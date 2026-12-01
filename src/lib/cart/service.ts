import "server-only";

import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import {
  GIFT_WRAP_SETTING_KEY,
  MAX_CART_LINE_QUANTITY,
  MAX_GIFT_MESSAGE_LENGTH,
  PRICE_FRESHNESS_MS,
} from "@/lib/cart/config";
import {
  assertCartOwned,
  getOrCreateActiveCart,
  resolveCartIdentity,
  touchCart,
  type CartIdentity,
} from "@/lib/cart/context";
import { identityOwnsPersonalizationResource } from "@/lib/personalization/access";
import {
  assertCustomerPhotosOwned,
  extractCustomerPhotos,
} from "@/lib/personalization/photos";
import {
  computeCustomizationFingerprint,
  hashPersonalizationData,
} from "@/lib/cart/fingerprint";
import {
  calculateCartSubtotal,
  calculateLinePrice,
  parseGiftWrapCharge,
  serializeMoney,
} from "@/lib/cart/pricing";
import {
  isStaticCartMode,
  staticAddToCart,
  staticClearCart,
  staticCountCartItems,
  staticGetCartView,
  staticRemoveItem,
  staticUpdateGiftOptions,
  staticUpdateQuantity,
} from "@/lib/cart/static-cart";
import type { AddToCartInput, CartActionResult } from "@/lib/cart/types";

export type { AddToCartInput, CartActionResult };

function normalizeGiftMessage(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const cleaned = raw
    .normalize("NFC")
    .replace(/\r\n/g, "\n")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
    .trim();
  if (!cleaned) return null;
  if (cleaned.length > MAX_GIFT_MESSAGE_LENGTH) {
    throw new Error(`Gift message must be at most ${MAX_GIFT_MESSAGE_LENGTH} characters.`);
  }
  return cleaned;
}

async function loadGiftWrapCharge(): Promise<Prisma.Decimal> {
  const setting = await prisma.siteSetting.findUnique({
    where: { key: GIFT_WRAP_SETTING_KEY },
  });
  return parseGiftWrapCharge(setting?.value);
}

async function assertPreviewApproved(input: {
  previewPublicId: string;
  templateId: string;
  personalizationData: Record<string, unknown>;
  identity: CartIdentity;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const preview = await prisma.personalizationPreview.findUnique({
    where: { publicId: input.previewPublicId },
  });
  if (!preview) {
    return { ok: false, error: "Personalization preview not found. Generate a new preview." };
  }
  if (preview.templateId !== input.templateId) {
    return { ok: false, error: "Preview does not match this template." };
  }
  if (!identityOwnsPersonalizationResource(input.identity, preview)) {
    return { ok: false, error: "Preview not authorized for this session." };
  }
  const dataHash = hashPersonalizationData(input.personalizationData);
  if (preview.sourceDataHash !== dataHash) {
    return {
      ok: false,
      error: "Personalization changed since preview. Regenerate and approve again.",
    };
  }
  if (!preview.approvedAt) {
    return { ok: false, error: "Approve the preview before adding to cart." };
  }
  return { ok: true };
}

async function loadSellableVariant(productId: string, variantId: string) {
  const product = await prisma.product.findFirst({
    where: { id: productId, deletedAt: null, status: "ACTIVE" },
    include: {
      variants: { where: { id: variantId, isActive: true } },
      personalizationTemplates: {
        include: { template: true },
      },
    },
  });
  if (!product || product.variants.length === 0) return null;
  const variant = product.variants[0];
  const publishedTemplate =
    product.personalizationTemplates
      .map((p) => p.template)
      .find((t) => t.status === "PUBLISHED" && t.isActive) ?? null;
  return { product, variant, publishedTemplate };
}

export async function addToCart(input: AddToCartInput): Promise<CartActionResult> {
  if (isStaticCartMode()) return staticAddToCart(input);

  try {
    const qty = Math.floor(input.quantity ?? 1);
    if (qty < 1 || qty > MAX_CART_LINE_QUANTITY) {
      return { ok: false, error: `Quantity must be between 1 and ${MAX_CART_LINE_QUANTITY}.` };
    }

    const sellable = await loadSellableVariant(input.productId, input.variantId);
    if (!sellable) {
      return { ok: false, error: "This product or variant is not available." };
    }

    const { product, variant, publishedTemplate } = sellable;
    let templateId = input.templateId ?? null;
    let personalizationCharge = new Prisma.Decimal(0);
    const personalizationData = (input.personalizationData ?? {}) as Record<string, unknown>;
    const customerPhotos = extractCustomerPhotos(personalizationData);
    const { identity, cartId } = await getOrCreateActiveCart();

    if (product.isPersonalizable) {
      // Photos are shared on WhatsApp; site upload is optional.
      if (customerPhotos.length > 0) {
        const photosOk = await assertCustomerPhotosOwned(customerPhotos, identity);
        if (!photosOk.ok) return photosOk;
      }

      if (publishedTemplate) {
        if (templateId && templateId !== publishedTemplate.id) {
          return { ok: false, error: "Invalid personalization template." };
        }
        templateId = publishedTemplate.id;
        personalizationCharge = publishedTemplate.personalizationCharge;

        // Prefer explicit approved preview when provided; otherwise allow photo-upload checkout.
        if (input.previewApproved && input.previewPublicId) {
          const previewOk = await assertPreviewApproved({
            previewPublicId: input.previewPublicId,
            templateId,
            personalizationData,
            identity,
          });
          if (!previewOk.ok) return previewOk;
        }
      } else {
        templateId = null;
        personalizationCharge = new Prisma.Decimal(0);
      }
    } else {
      templateId = null;
    }

    const giftMessage = normalizeGiftMessage(input.giftMessage);
    const giftWrapping = Boolean(input.giftWrapping);
    const giftWrapCharge = giftWrapping ? await loadGiftWrapCharge() : new Prisma.Decimal(0);
    const storedPersonalization = product.isPersonalizable
      ? {
          ...personalizationData,
          customerPhotos,
        }
      : null;
    const fingerprint = computeCustomizationFingerprint({
      productId: product.id,
      variantId: variant.id,
      templateId,
      personalization: storedPersonalization,
      giftWrapping,
      giftMessage,
    });

    const priced = calculateLinePrice({
      unitPrice: variant.price,
      quantity: qty,
      personalizationCharge,
      giftWrapCharge,
      giftWrapping,
    });

    await prisma.$transaction(async (tx) => {
      const existing = await tx.cartItem.findUnique({
        where: {
          cartId_variantId_customizationFingerprint: {
            cartId,
            variantId: variant.id,
            customizationFingerprint: fingerprint,
          },
        },
      });

      if (existing) {
        const newQty = Math.min(MAX_CART_LINE_QUANTITY, existing.quantity + qty);
        await tx.cartItem.update({
          where: { id: existing.id },
          data: {
            quantity: newQty,
            unitPriceSnapshot: priced.unitPrice,
            personalizationChargeSnapshot: priced.personalizationCharge,
            giftWrapChargeSnapshot: priced.giftWrapCharge,
            priceCalculatedAt: new Date(),
            lineUnavailable: false,
          },
        });
      } else {
        await tx.cartItem.create({
          data: {
            cartId,
            productId: product.id,
            variantId: variant.id,
            templateId,
            quantity: qty,
            unitPriceSnapshot: priced.unitPrice,
            personalizationChargeSnapshot: priced.personalizationCharge,
            giftWrapChargeSnapshot: priced.giftWrapCharge,
            priceCalculatedAt: new Date(),
            personalizationData:
              storedPersonalization === null
                ? Prisma.JsonNull
                : (storedPersonalization as Prisma.InputJsonValue),
            personalizationDataHash: storedPersonalization
              ? hashPersonalizationData(storedPersonalization)
              : null,
            personalizationPreviewRef: input.previewPublicId ?? null,
            previewApprovedAt:
              input.previewApproved && input.previewPublicId
                ? new Date()
                : product.isPersonalizable && customerPhotos.length > 0
                  ? new Date()
                  : null,
            customizationFingerprint: fingerprint,
            giftWrapping,
            giftMessage,
          },
        });
      }
    });

    await touchCart(cartId, identity);
    return {
      ok: true,
      cartId,
      message:
        customerPhotos.length > 0
          ? `Added to cart with ${customerPhotos.length} photo${customerPhotos.length === 1 ? "" : "s"}.`
          : "Added to cart.",
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Unable to update cart.",
    };
  }
}

export async function updateCartItemQuantity(
  itemId: string,
  quantity: number,
): Promise<CartActionResult> {
  if (isStaticCartMode()) return staticUpdateQuantity(itemId, quantity);

  const qty = Math.floor(quantity);
  if (qty < 1 || qty > MAX_CART_LINE_QUANTITY) {
    return { ok: false, error: `Quantity must be between 1 and ${MAX_CART_LINE_QUANTITY}.` };
  }
  const { identity, cartId } = await getOrCreateActiveCart();
  const item = await prisma.cartItem.findFirst({ where: { id: itemId, cartId } });
  if (!item || !(await assertCartOwned(cartId, identity))) {
    return { ok: false, error: "Cart item not found." };
  }
  await prisma.cartItem.update({
    where: { id: item.id },
    data: { quantity: qty },
  });
  await touchCart(cartId, identity);
  return { ok: true, cartId };
}

export async function removeCartItem(itemId: string): Promise<CartActionResult> {
  if (isStaticCartMode()) return staticRemoveItem(itemId);

  const { identity, cartId } = await getOrCreateActiveCart();
  const result = await prisma.cartItem.deleteMany({ where: { id: itemId, cartId } });
  if (!result.count) return { ok: false, error: "Cart item not found." };
  await touchCart(cartId, identity);
  return { ok: true, cartId };
}

export async function updateCartItemGiftOptions(input: {
  itemId: string;
  giftWrapping: boolean;
  giftMessage?: string | null;
}): Promise<CartActionResult> {
  if (isStaticCartMode()) return staticUpdateGiftOptions(input);

  try {
    const giftMessage = normalizeGiftMessage(input.giftMessage);
    const giftWrapping = Boolean(input.giftWrapping);
    const { identity, cartId } = await getOrCreateActiveCart();
    const item = await prisma.cartItem.findFirst({
      where: { id: input.itemId, cartId },
      include: { variant: true, template: true },
    });
    if (!item || !(await assertCartOwned(cartId, identity))) {
      return { ok: false, error: "Cart item not found." };
    }

    const giftWrapChargeSetting = giftWrapping ? await loadGiftWrapCharge() : new Prisma.Decimal(0);
    const fingerprint = computeCustomizationFingerprint({
      productId: item.productId,
      variantId: item.variantId,
      templateId: item.templateId,
      personalization: (item.personalizationData as Record<string, unknown> | null) ?? null,
      giftWrapping,
      giftMessage,
    });

    if (fingerprint === item.customizationFingerprint) {
      const priced = calculateLinePrice({
        unitPrice: item.variant.price,
        quantity: item.quantity,
        personalizationCharge: item.template?.personalizationCharge ?? 0,
        giftWrapCharge: giftWrapChargeSetting,
        giftWrapping,
      });
      await prisma.cartItem.update({
        where: { id: item.id },
        data: {
          giftWrapping,
          giftMessage,
          giftWrapChargeSnapshot: priced.giftWrapCharge,
          priceCalculatedAt: new Date(),
        },
      });
      await touchCart(cartId, identity);
      return { ok: true, cartId };
    }

    const priced = calculateLinePrice({
      unitPrice: item.variant.price,
      quantity: item.quantity,
      personalizationCharge: item.template?.personalizationCharge ?? 0,
      giftWrapCharge: giftWrapChargeSetting,
      giftWrapping,
    });

    await prisma.$transaction(async (tx) => {
      const duplicate = await tx.cartItem.findUnique({
        where: {
          cartId_variantId_customizationFingerprint: {
            cartId,
            variantId: item.variantId,
            customizationFingerprint: fingerprint,
          },
        },
      });

      if (duplicate && duplicate.id !== item.id) {
        await tx.cartItem.update({
          where: { id: duplicate.id },
          data: {
            quantity: Math.min(MAX_CART_LINE_QUANTITY, duplicate.quantity + item.quantity),
            giftWrapping,
            giftMessage,
            giftWrapChargeSnapshot: priced.giftWrapCharge,
            priceCalculatedAt: new Date(),
          },
        });
        await tx.cartItem.delete({ where: { id: item.id } });
      } else {
        await tx.cartItem.update({
          where: { id: item.id },
          data: {
            giftWrapping,
            giftMessage,
            customizationFingerprint: fingerprint,
            giftWrapChargeSnapshot: priced.giftWrapCharge,
            priceCalculatedAt: new Date(),
          },
        });
      }
    });

    await touchCart(cartId, identity);
    return { ok: true, cartId };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Unable to update gift options.",
    };
  }
}

export async function clearCart(): Promise<CartActionResult> {
  if (isStaticCartMode()) return staticClearCart();

  const { identity, cartId } = await getOrCreateActiveCart();
  if (!(await assertCartOwned(cartId, identity))) {
    return { ok: false, error: "Cart not found." };
  }
  await prisma.cartItem.deleteMany({ where: { cartId } });
  await touchCart(cartId, identity);
  return { ok: true, cartId, message: "Cart cleared." };
}

export async function getCartView() {
  if (isStaticCartMode()) return staticGetCartView();

  const { identity, cartId } = await getOrCreateActiveCart();
  const giftWrapCharge = await loadGiftWrapCharge();
  let priceChanged = false;

  const cart = await prisma.cart.findUnique({
    where: { id: cartId },
    include: {
      items: {
        include: {
          product: {
            include: { media: { where: { isPrimary: true }, take: 1 } },
          },
          variant: true,
          template: true,
        },
        orderBy: { createdAt: "asc" },
      },
    },
  });

  if (!cart) return null;

  const lines = [];
  for (const item of cart.items) {
    const available =
      item.product.status === "ACTIVE" &&
      !item.product.deletedAt &&
      item.variant.isActive;
    const priced = calculateLinePrice({
      unitPrice: item.variant.price,
      quantity: item.quantity,
      personalizationCharge: item.template?.personalizationCharge ?? 0,
      giftWrapCharge,
      giftWrapping: item.giftWrapping,
    });

    const stale =
      Date.now() - item.priceCalculatedAt.getTime() > PRICE_FRESHNESS_MS ||
      !item.unitPriceSnapshot.equals(priced.unitPrice) ||
      !item.personalizationChargeSnapshot.equals(priced.personalizationCharge) ||
      !item.giftWrapChargeSnapshot.equals(priced.giftWrapCharge);

    if (stale || item.lineUnavailable !== !available) {
      priceChanged =
        priceChanged ||
        !item.unitPriceSnapshot.equals(priced.unitPrice) ||
        !item.personalizationChargeSnapshot.equals(priced.personalizationCharge);
      await prisma.cartItem.update({
        where: { id: item.id },
        data: {
          unitPriceSnapshot: priced.unitPrice,
          personalizationChargeSnapshot: priced.personalizationCharge,
          giftWrapChargeSnapshot: priced.giftWrapCharge,
          priceCalculatedAt: new Date(),
          lineUnavailable: !available,
        },
      });
    }

    lines.push({
      id: item.id,
      productId: item.productId,
      variantId: item.variantId,
      name: item.product.name,
      variantName: item.variant.name,
      slug: item.product.slug,
      imageUrl: item.product.media[0]?.url ?? null,
      quantity: item.quantity,
      giftWrapping: item.giftWrapping,
      giftMessage: item.giftMessage,
      unavailable: !available,
      unitPrice: serializeMoney(priced.unitPrice),
      personalizationCharge: serializeMoney(priced.personalizationCharge),
      giftWrapCharge: serializeMoney(priced.giftWrapCharge),
      lineSubtotal: serializeMoney(priced.lineSubtotal),
      previewApproved: Boolean(item.previewApprovedAt),
      previousUnitPrice: serializeMoney(item.unitPriceSnapshot),
    });
  }

  const subtotal = calculateCartSubtotal(
    lines.map((l, i) =>
      calculateLinePrice({
        unitPrice: cart.items[i].variant.price,
        quantity: l.quantity,
        personalizationCharge: cart.items[i].template?.personalizationCharge ?? 0,
        giftWrapCharge,
        giftWrapping: l.giftWrapping,
      }),
    ),
  );

  await touchCart(cartId, identity);

  return {
    cartId,
    identityKind: identity.kind,
    currency: cart.currency,
    itemCount: lines.reduce((n, l) => n + l.quantity, 0),
    lines,
    subtotal: serializeMoney(subtotal),
    priceChanged,
    giftWrapChargeDefault: serializeMoney(giftWrapCharge),
  };
}

export async function countCartItems(identity?: CartIdentity): Promise<number> {
  if (isStaticCartMode()) return staticCountCartItems();

  try {
    const ctx = identity
      ? await (async () => {
          const { findActiveCart } = await import("@/lib/cart/context");
          const cart = await findActiveCart(prisma, identity);
          return cart?.id ?? null;
        })()
      : await (async () => {
          const id = await resolveCartIdentity();
          const { findActiveCart } = await import("@/lib/cart/context");
          const cart = await findActiveCart(prisma, id);
          return cart?.id ?? null;
        })();
    if (!ctx) return 0;
    const agg = await prisma.cartItem.aggregate({
      where: { cartId: ctx },
      _sum: { quantity: true },
    });
    return agg._sum.quantity ?? 0;
  } catch {
    return 0;
  }
}
