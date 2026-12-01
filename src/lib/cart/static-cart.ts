import "server-only";

import { randomUUID } from "node:crypto";
import { Prisma } from "@prisma/client";
import { cookies } from "next/headers";
import {
  DEFAULT_GIFT_WRAP_CHARGE,
  GIFT_WRAP_SETTING_KEY,
  MAX_CART_LINE_QUANTITY,
  MAX_GIFT_MESSAGE_LENGTH,
} from "@/lib/cart/config";
import { computeCustomizationFingerprint } from "@/lib/cart/fingerprint";
import {
  calculateCartSubtotal,
  calculateLinePrice,
  parseGiftWrapCharge,
  serializeMoney,
} from "@/lib/cart/pricing";
import {
  loadStaticCatalogue,
  preferStaticCatalogue,
  staticSettings,
} from "@/lib/catalogue/static-store";
import type { AddToCartInput, CartActionResult } from "@/lib/cart/types";

export const STATIC_CART_COOKIE = "ag_static_cart";
const STATIC_CART_MAX_AGE_SECONDS = 60 * 60 * 24 * 30;

type StaticCartLine = {
  id: string;
  productId: string;
  variantId: string;
  name: string;
  variantName: string;
  slug: string;
  imageUrl: string | null;
  quantity: number;
  giftWrapping: boolean;
  giftMessage: string | null;
  personalizationData: Record<string, unknown> | null;
  customizationFingerprint: string;
  unitPrice: string;
  personalizationCharge: string;
  giftWrapCharge: string;
};

type StaticCartState = {
  cartId: string;
  lines: StaticCartLine[];
  updatedAt: string;
};

function emptyCart(): StaticCartState {
  return { cartId: randomUUID(), lines: [], updatedAt: new Date().toISOString() };
}

async function readCart(): Promise<StaticCartState> {
  const jar = await cookies();
  const raw = jar.get(STATIC_CART_COOKIE)?.value;
  if (!raw) return emptyCart();
  try {
    const parsed = JSON.parse(raw) as StaticCartState;
    if (!parsed?.cartId || !Array.isArray(parsed.lines)) return emptyCart();
    return parsed;
  } catch {
    return emptyCart();
  }
}

async function writeCart(cart: StaticCartState): Promise<void> {
  const jar = await cookies();
  jar.set(STATIC_CART_COOKIE, JSON.stringify({ ...cart, updatedAt: new Date().toISOString() }), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: STATIC_CART_MAX_AGE_SECONDS,
  });
}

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

function giftWrapCharge(): Prisma.Decimal {
  const settings = staticSettings();
  return parseGiftWrapCharge(settings[GIFT_WRAP_SETTING_KEY] ?? DEFAULT_GIFT_WRAP_CHARGE);
}

function findSellable(productId: string, variantId: string) {
  const data = loadStaticCatalogue();
  if (!data) return null;
  const product = data.products.find(
    (p) => p.card.id === productId || p.detail.id === productId,
  );
  if (!product) return null;
  const variant = product.detail.variants.find((v) => v.id === variantId && v.isActive);
  if (!variant) return null;
  return {
    product: product.detail,
    card: product.card,
    variant,
  };
}

export function isStaticCartMode(): boolean {
  return preferStaticCatalogue();
}

export async function staticAddToCart(input: AddToCartInput): Promise<CartActionResult> {
  try {
    const qty = Math.floor(input.quantity ?? 1);
    if (qty < 1 || qty > MAX_CART_LINE_QUANTITY) {
      return { ok: false, error: `Quantity must be between 1 and ${MAX_CART_LINE_QUANTITY}.` };
    }

    const sellable = findSellable(input.productId, input.variantId);
    if (!sellable) {
      return { ok: false, error: "This product or variant is not available." };
    }

    const { product, card, variant } = sellable;
    const giftMessage = normalizeGiftMessage(input.giftMessage);
    const giftWrapping = Boolean(input.giftWrapping);
    const wrap = giftWrapping ? giftWrapCharge() : new Prisma.Decimal(0);
    const personalizationData =
      product.isPersonalizable && input.personalizationData
        ? { ...input.personalizationData }
        : null;
    const fingerprint = computeCustomizationFingerprint({
      productId: product.id,
      variantId: variant.id,
      templateId: null,
      personalization: personalizationData,
      giftWrapping,
      giftMessage,
    });

    const priced = calculateLinePrice({
      unitPrice: variant.price.amount,
      quantity: qty,
      personalizationCharge: 0,
      giftWrapCharge: wrap,
      giftWrapping,
    });

    const cart = await readCart();
    const existing = cart.lines.find(
      (line) =>
        line.variantId === variant.id && line.customizationFingerprint === fingerprint,
    );

    if (existing) {
      existing.quantity = Math.min(MAX_CART_LINE_QUANTITY, existing.quantity + qty);
      existing.unitPrice = serializeMoney(priced.unitPrice);
      existing.personalizationCharge = serializeMoney(priced.personalizationCharge);
      existing.giftWrapCharge = serializeMoney(priced.giftWrapCharge);
    } else {
      cart.lines.push({
        id: randomUUID(),
        productId: product.id,
        variantId: variant.id,
        name: product.name,
        variantName: variant.name,
        slug: product.slug,
        imageUrl: card.imageUrl || product.media.find((m) => m.isPrimary)?.url || null,
        quantity: qty,
        giftWrapping,
        giftMessage,
        personalizationData,
        customizationFingerprint: fingerprint,
        unitPrice: serializeMoney(priced.unitPrice),
        personalizationCharge: serializeMoney(priced.personalizationCharge),
        giftWrapCharge: serializeMoney(priced.giftWrapCharge),
      });
    }

    await writeCart(cart);
    return { ok: true, cartId: cart.cartId, message: "Added to cart." };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Unable to update cart.",
    };
  }
}

export async function staticUpdateQuantity(
  itemId: string,
  quantity: number,
): Promise<CartActionResult> {
  const qty = Math.floor(quantity);
  if (qty < 1 || qty > MAX_CART_LINE_QUANTITY) {
    return { ok: false, error: `Quantity must be between 1 and ${MAX_CART_LINE_QUANTITY}.` };
  }
  const cart = await readCart();
  const item = cart.lines.find((line) => line.id === itemId);
  if (!item) return { ok: false, error: "Cart item not found." };
  item.quantity = qty;
  await writeCart(cart);
  return { ok: true, cartId: cart.cartId };
}

export async function staticRemoveItem(itemId: string): Promise<CartActionResult> {
  const cart = await readCart();
  const next = cart.lines.filter((line) => line.id !== itemId);
  if (next.length === cart.lines.length) return { ok: false, error: "Cart item not found." };
  cart.lines = next;
  await writeCart(cart);
  return { ok: true, cartId: cart.cartId };
}

export async function staticUpdateGiftOptions(input: {
  itemId: string;
  giftWrapping: boolean;
  giftMessage?: string | null;
}): Promise<CartActionResult> {
  try {
    const giftMessage = normalizeGiftMessage(input.giftMessage);
    const giftWrapping = Boolean(input.giftWrapping);
    const cart = await readCart();
    const item = cart.lines.find((line) => line.id === input.itemId);
    if (!item) return { ok: false, error: "Cart item not found." };

    const wrap = giftWrapping ? giftWrapCharge() : new Prisma.Decimal(0);
    const fingerprint = computeCustomizationFingerprint({
      productId: item.productId,
      variantId: item.variantId,
      templateId: null,
      personalization: item.personalizationData,
      giftWrapping,
      giftMessage,
    });

    const priced = calculateLinePrice({
      unitPrice: item.unitPrice,
      quantity: item.quantity,
      personalizationCharge: item.personalizationCharge,
      giftWrapCharge: wrap,
      giftWrapping,
    });

    const duplicate = cart.lines.find(
      (line) =>
        line.id !== item.id &&
        line.variantId === item.variantId &&
        line.customizationFingerprint === fingerprint,
    );

    if (duplicate) {
      duplicate.quantity = Math.min(MAX_CART_LINE_QUANTITY, duplicate.quantity + item.quantity);
      duplicate.giftWrapping = giftWrapping;
      duplicate.giftMessage = giftMessage;
      duplicate.giftWrapCharge = serializeMoney(priced.giftWrapCharge);
      cart.lines = cart.lines.filter((line) => line.id !== item.id);
    } else {
      item.giftWrapping = giftWrapping;
      item.giftMessage = giftMessage;
      item.customizationFingerprint = fingerprint;
      item.giftWrapCharge = serializeMoney(priced.giftWrapCharge);
    }

    await writeCart(cart);
    return { ok: true, cartId: cart.cartId };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Unable to update gift options.",
    };
  }
}

export async function staticClearCart(): Promise<CartActionResult> {
  const cart = emptyCart();
  await writeCart(cart);
  return { ok: true, cartId: cart.cartId, message: "Cart cleared." };
}

export async function staticGetCartView() {
  const cart = await readCart();
  const wrapDefault = giftWrapCharge();

  const lines = cart.lines.map((item) => {
    const priced = calculateLinePrice({
      unitPrice: item.unitPrice,
      quantity: item.quantity,
      personalizationCharge: item.personalizationCharge,
      giftWrapCharge: wrapDefault,
      giftWrapping: item.giftWrapping,
    });
    return {
      id: item.id,
      productId: item.productId,
      variantId: item.variantId,
      name: item.name,
      variantName: item.variantName,
      slug: item.slug,
      imageUrl: item.imageUrl,
      quantity: item.quantity,
      giftWrapping: item.giftWrapping,
      giftMessage: item.giftMessage,
      unavailable: false,
      unitPrice: serializeMoney(priced.unitPrice),
      personalizationCharge: serializeMoney(priced.personalizationCharge),
      giftWrapCharge: serializeMoney(priced.giftWrapCharge),
      lineSubtotal: serializeMoney(priced.lineSubtotal),
      previewApproved: true,
      previousUnitPrice: item.unitPrice,
    };
  });

  const subtotal = calculateCartSubtotal(
    lines.map((line) =>
      calculateLinePrice({
        unitPrice: line.unitPrice,
        quantity: line.quantity,
        personalizationCharge: line.personalizationCharge,
        giftWrapCharge: line.giftWrapCharge,
        giftWrapping: line.giftWrapping,
      }),
    ),
  );

  return {
    cartId: cart.cartId,
    identityKind: "guest" as const,
    currency: "INR",
    itemCount: lines.reduce((n, line) => n + line.quantity, 0),
    lines,
    subtotal: serializeMoney(subtotal),
    priceChanged: false,
    giftWrapChargeDefault: serializeMoney(wrapDefault),
  };
}

export async function staticCountCartItems(): Promise<number> {
  const cart = await readCart();
  return cart.lines.reduce((n, line) => n + line.quantity, 0);
}
