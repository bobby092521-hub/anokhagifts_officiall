import "server-only";

import { prisma } from "@/lib/db/prisma";
import { CART_CURRENCY, CUSTOMER_CART_MAX_AGE_DAYS } from "@/lib/cart/config";
import { clearGuestCartCookie, findActiveCart, getGuestTokenHashFromCookie } from "@/lib/cart/context";
import { writeAuditLog } from "@/lib/auth/audit";
import { MAX_CART_LINE_QUANTITY } from "@/lib/cart/config";

/**
 * Merge verified guest cart into the customer's ACTIVE cart.
 * Idempotent: already-CONVERTED guest carts are no-ops.
 */
export async function mergeGuestCartIntoCustomer(userId: string): Promise<{
  ok: boolean;
  merged: boolean;
  error?: string;
}> {
  const guestHash = await getGuestTokenHashFromCookie();
  if (!guestHash) return { ok: true, merged: false };

  let hadGuestCart = false;
  try {
    await prisma.$transaction(async (tx) => {
      const guestCart = await tx.cart.findFirst({
        where: {
          sessionToken: guestHash,
          status: "ACTIVE",
          currency: CART_CURRENCY,
        },
        include: { items: true },
      });

      if (!guestCart) return;
      hadGuestCart = true;

      let customerCart = await tx.cart.findFirst({
        where: {
          userId,
          status: "ACTIVE",
          currency: CART_CURRENCY,
        },
      });

      if (!customerCart) {
        customerCart = await tx.cart.create({
          data: {
            userId,
            status: "ACTIVE",
            currency: CART_CURRENCY,
            expiresAt: new Date(
              Date.now() + CUSTOMER_CART_MAX_AGE_DAYS * 24 * 60 * 60 * 1000,
            ),
            lastActivityAt: new Date(),
          },
        });
      }

      for (const item of guestCart.items) {
        const product = await tx.product.findFirst({
          where: { id: item.productId, deletedAt: null },
        });
        const variant = await tx.productVariant.findFirst({
          where: { id: item.variantId, productId: item.productId },
        });
        const unavailable =
          !product ||
          product.status !== "ACTIVE" ||
          !variant ||
          !variant.isActive;

        const existing = await tx.cartItem.findUnique({
          where: {
            cartId_variantId_customizationFingerprint: {
              cartId: customerCart.id,
              variantId: item.variantId,
              customizationFingerprint: item.customizationFingerprint,
            },
          },
        });

        if (existing) {
          await tx.cartItem.update({
            where: { id: existing.id },
            data: {
              quantity: Math.min(
                MAX_CART_LINE_QUANTITY,
                existing.quantity + item.quantity,
              ),
              unitPriceSnapshot: variant?.price ?? item.unitPriceSnapshot,
              personalizationChargeSnapshot: item.personalizationChargeSnapshot,
              giftWrapChargeSnapshot: item.giftWrapChargeSnapshot,
              priceCalculatedAt: new Date(),
              lineUnavailable: unavailable || existing.lineUnavailable,
              personalizationPreviewRef:
                existing.personalizationPreviewRef ?? item.personalizationPreviewRef,
              previewApprovedAt: existing.previewApprovedAt ?? item.previewApprovedAt,
            },
          });
        } else {
          await tx.cartItem.create({
            data: {
              cartId: customerCart.id,
              productId: item.productId,
              variantId: item.variantId,
              templateId: item.templateId,
              quantity: Math.min(MAX_CART_LINE_QUANTITY, item.quantity),
              unitPriceSnapshot: variant?.price ?? item.unitPriceSnapshot,
              personalizationChargeSnapshot: item.personalizationChargeSnapshot,
              giftWrapChargeSnapshot: item.giftWrapChargeSnapshot,
              priceCalculatedAt: new Date(),
              personalizationData: item.personalizationData ?? undefined,
              personalizationDataHash: item.personalizationDataHash,
              personalizationPreviewRef: item.personalizationPreviewRef,
              previewApprovedAt: item.previewApprovedAt,
              customizationFingerprint: item.customizationFingerprint,
              giftWrapping: item.giftWrapping,
              giftMessage: item.giftMessage,
              lineUnavailable: unavailable,
            },
          });
        }
      }

      // Transfer upload/preview ownership
      await tx.personalizationUpload.updateMany({
        where: { guestTokenHash: guestHash, userId: null },
        data: { userId, guestTokenHash: null },
      });
      await tx.personalizationPreview.updateMany({
        where: { guestTokenHash: guestHash, userId: null },
        data: { userId, guestTokenHash: null },
      });

      await tx.cart.update({
        where: { id: guestCart.id },
        data: {
          status: "CONVERTED",
          mergedIntoCartId: customerCart.id,
          sessionToken: null,
        },
      });

      await tx.cart.update({
        where: { id: customerCart.id },
        data: { lastActivityAt: new Date() },
      });
    });

    if (hadGuestCart) {
      await clearGuestCartCookie();
      await writeAuditLog({
        actorId: userId,
        action: "OTHER",
        entityType: "Cart",
        entityId: userId,
        metadata: { event: "guest_cart_merged" },
      });
    }

    return { ok: true, merged: hadGuestCart };
  } catch {
    return { ok: false, merged: false, error: "Unable to merge your guest cart." };
  }
}

export async function findCustomerActiveCartId(userId: string) {
  const cart = await findActiveCart(prisma, { kind: "customer", userId });
  return cart?.id ?? null;
}
