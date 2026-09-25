import "server-only";

import { createHash } from "node:crypto";
import type { Cart, CartItem, Prisma, Product, ProductVariant, PersonalizationTemplate } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { CART_CURRENCY, MAX_CART_LINE_QUANTITY, MAX_GIFT_MESSAGE_LENGTH } from "@/lib/cart/config";
import type { CartIdentity } from "@/lib/cart/context";
import { hashPersonalizationData } from "@/lib/cart/fingerprint";
import { identityOwnsPersonalizationResource } from "@/lib/personalization/access";
import {
  assertCustomerPhotosOwned,
  extractCustomerPhotos,
} from "@/lib/personalization/photos";
import { CHECKOUT_CURRENCY } from "@/lib/checkout/config";

export type CheckoutBlockingError = {
  code: string;
  message: string;
  cartItemId?: string;
};

export type EligibleCartItem = CartItem & {
  product: Product & {
    media: { url: string; isPrimary: boolean }[];
    categories: { categoryId: string }[];
  };
  variant: ProductVariant;
  template: PersonalizationTemplate | null;
};

export type EligibleCart = Cart & {
  items: EligibleCartItem[];
};

export type CheckoutEligibilityResult =
  | { ok: true; cart: EligibleCart; cartSnapshotHash: string }
  | { ok: false; errors: CheckoutBlockingError[] };

type Db = Prisma.TransactionClient | typeof prisma;

function err(
  code: string,
  message: string,
  cartItemId?: string,
): CheckoutBlockingError {
  return { code, message, cartItemId };
}

export function computeCartSnapshotHash(cart: {
  id: string;
  currency: string;
  items: Array<{
    id: string;
    variantId: string;
    quantity: number;
    customizationFingerprint: string;
    unitPriceSnapshot: Prisma.Decimal;
    personalizationChargeSnapshot: Prisma.Decimal;
    giftWrapChargeSnapshot: Prisma.Decimal;
    personalizationDataHash: string | null;
    personalizationPreviewRef: string | null;
    giftWrapping: boolean;
    giftMessage: string | null;
  }>;
}): string {
  const payload = {
    cartId: cart.id,
    currency: cart.currency,
    items: cart.items
      .map((i) => ({
        id: i.id,
        variantId: i.variantId,
        quantity: i.quantity,
        fingerprint: i.customizationFingerprint,
        unit: i.unitPriceSnapshot.toFixed(2),
        personalization: i.personalizationChargeSnapshot.toFixed(2),
        giftWrap: i.giftWrapChargeSnapshot.toFixed(2),
        dataHash: i.personalizationDataHash,
        preview: i.personalizationPreviewRef,
        giftWrapping: i.giftWrapping,
        giftMessage: i.giftMessage,
      }))
      .sort((a, b) => a.id.localeCompare(b.id)),
  };
  return createHash("sha256").update(JSON.stringify(payload)).digest("hex");
}

async function assertPreviewStillValid(
  item: EligibleCartItem,
  identity: CartIdentity,
): Promise<CheckoutBlockingError | null> {
  if (!item.product.isPersonalizable) return null;

  const data = (item.personalizationData as Record<string, unknown> | null) ?? {};
  const photos = extractCustomerPhotos(data);

  // Photo-upload personalization (Framebazaar-style): no template preview required.
  if (photos.length > 0) {
    const photosOk = await assertCustomerPhotosOwned(photos, identity);
    if (!photosOk.ok) {
      return err("PHOTOS_INVALID", photosOk.error, item.id);
    }
    return null;
  }

  if (!item.templateId || !item.template) {
    return err("PERSONALIZATION_TEMPLATE", "Personalization template is missing.", item.id);
  }
  if (item.template.status !== "PUBLISHED" || !item.template.isActive) {
    return err("PERSONALIZATION_TEMPLATE", "Personalization template is no longer available.", item.id);
  }
  if (!item.previewApprovedAt || !item.personalizationPreviewRef) {
    return err("PREVIEW_REQUIRED", "Approve the personalization preview before checkout.", item.id);
  }
  const preview = await prisma.personalizationPreview.findUnique({
    where: { publicId: item.personalizationPreviewRef },
  });
  if (!preview) {
    return err("PREVIEW_MISSING", "Personalization preview is missing. Regenerate and approve.", item.id);
  }
  if (preview.templateId !== item.templateId) {
    return err("PREVIEW_MISMATCH", "Preview does not match the personalization template.", item.id);
  }
  if (!identityOwnsPersonalizationResource(identity, preview)) {
    return err("PREVIEW_UNAUTHORIZED", "Preview is not authorized for this session.", item.id);
  }
  if (!preview.approvedAt) {
    return err("PREVIEW_NOT_APPROVED", "Personalization preview is not approved.", item.id);
  }
  const dataHash = hashPersonalizationData(data);
  if (preview.sourceDataHash !== dataHash || item.personalizationDataHash !== dataHash) {
    return err(
      "PREVIEW_STALE",
      "Personalization changed since preview approval. Regenerate and approve again.",
      item.id,
    );
  }
  return null;
}

/**
 * Centralized checkout eligibility. Never silently mutates cart lines.
 * Call before starting checkout and again before order/payment finalization.
 */
export async function validateCheckoutEligibility(
  identity: CartIdentity,
  cartId?: string,
  db: Db = prisma,
): Promise<CheckoutEligibilityResult> {
  const errors: CheckoutBlockingError[] = [];
  const now = new Date();

  const where =
    identity.kind === "customer"
      ? {
          ...(cartId ? { id: cartId } : {}),
          userId: identity.userId,
        }
      : {
          ...(cartId ? { id: cartId } : {}),
          sessionToken: identity.tokenHash,
        };

  const cart = await db.cart.findFirst({
    where,
    include: {
      items: {
        include: {
          product: {
            include: {
              media: { where: { isPrimary: true }, take: 1 },
              categories: { select: { categoryId: true } },
            },
          },
          variant: true,
          template: true,
        },
        orderBy: { createdAt: "asc" },
      },
    },
    orderBy: { updatedAt: "desc" },
  });

  if (!cart) {
    return { ok: false, errors: [err("CART_NOT_FOUND", "No active cart found for checkout.")] };
  }

  if (cart.status === "CONVERTED") {
    errors.push(err("CART_CONVERTED", "This cart has already been converted to an order."));
  } else if (cart.status !== "ACTIVE") {
    errors.push(err("CART_INACTIVE", `Cart is not active (status: ${cart.status}).`));
  }

  if (cart.expiresAt && cart.expiresAt <= now) {
    errors.push(err("CART_EXPIRED", "Your cart has expired. Review items in the cart and try again."));
  }

  if (cart.currency !== CHECKOUT_CURRENCY && cart.currency !== CART_CURRENCY) {
    errors.push(err("CURRENCY", `Only ${CHECKOUT_CURRENCY} checkout is supported.`));
  }

  if (cart.items.length === 0) {
    errors.push(err("CART_EMPTY", "Add at least one item before checkout."));
  }

  const successfulOrder = await db.order.findFirst({
    where: {
      cartId: cart.id,
      status: { in: ["PAID", "CONFIRMED", "IN_PRODUCTION", "QUALITY_CHECK", "PACKED", "SHIPPED", "DELIVERED"] },
    },
    select: { id: true },
  });
  if (successfulOrder) {
    errors.push(err("CART_ORDERED", "This cart is already attached to a successful order."));
  }

  for (const item of cart.items) {
    if (item.quantity < 1 || item.quantity > MAX_CART_LINE_QUANTITY) {
      errors.push(
        err("QUANTITY", `Quantity must be between 1 and ${MAX_CART_LINE_QUANTITY}.`, item.id),
      );
    }
    if (item.lineUnavailable) {
      errors.push(err("LINE_UNAVAILABLE", "An item in your cart is unavailable.", item.id));
    }
    if (item.product.deletedAt || item.product.status !== "ACTIVE") {
      errors.push(err("PRODUCT_INACTIVE", `"${item.product.name}" is no longer available.`, item.id));
    }
    if (!item.variant.isActive || item.variant.productId !== item.productId) {
      errors.push(err("VARIANT_INACTIVE", "A selected variant is no longer available.", item.id));
    }
    if (!item.product.isMadeToOrder) {
      if (
        item.variant.inventoryPolicy === "DENY" &&
        item.variant.inventoryQuantity < item.quantity
      ) {
        errors.push(
          err(
            "INVENTORY",
            `Insufficient stock for "${item.product.name}" (${item.variant.name}).`,
            item.id,
          ),
        );
      }
    }
    if (item.giftWrapping && item.giftWrapChargeSnapshot.isNeg()) {
      errors.push(err("GIFT_WRAP", "Gift wrap charge is invalid.", item.id));
    }
    if (item.giftMessage && item.giftMessage.length > MAX_GIFT_MESSAGE_LENGTH) {
      errors.push(err("GIFT_MESSAGE", "Gift message is too long.", item.id));
    }
    if (item.product.isPersonalizable) {
      const previewErr = await assertPreviewStillValid(item as EligibleCartItem, identity);
      if (previewErr) errors.push(previewErr);
    }
  }

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  const eligible = cart as EligibleCart;
  return {
    ok: true,
    cart: eligible,
    cartSnapshotHash: computeCartSnapshotHash(eligible),
  };
}
