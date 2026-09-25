"use server";

import { revalidatePath } from "next/cache";
import {
  addToCart,
  clearCart,
  removeCartItem,
  updateCartItemGiftOptions,
  updateCartItemQuantity,
} from "@/lib/cart/service";
import {
  addToCartSchema,
  parsePersonalizationJson,
  updateGiftSchema,
  updateQuantitySchema,
} from "@/lib/validation/cart";

export type CartActionState = {
  error?: string;
  ok?: boolean;
  message?: string;
  priceChanged?: boolean;
  redirectTo?: string;
};

function revalidateCartPaths() {
  revalidatePath("/cart");
  revalidatePath("/", "layout");
}

export async function addToCartAction(
  _prev: CartActionState,
  formData: FormData,
): Promise<CartActionState> {
  const parsed = addToCartSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid cart request." };
  }

  let personalizationData: Record<string, unknown> | undefined;
  try {
    personalizationData = parsePersonalizationJson(parsed.data.personalizationJson);
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Invalid personalization." };
  }

  const result = await addToCart({
    productId: parsed.data.productId,
    variantId: parsed.data.variantId,
    quantity: parsed.data.quantity,
    giftWrapping: parsed.data.giftWrapping,
    giftMessage: parsed.data.giftMessage,
    templateId: parsed.data.templateId,
    previewPublicId: parsed.data.previewPublicId,
    previewApproved: parsed.data.previewApproved,
    personalizationData,
  });

  if (!result.ok) return { error: result.error };
  revalidateCartPaths();
  const goCheckout = formData.get("goCheckout") === "1" || formData.get("goCheckout") === "true";
  return {
    ok: true,
    message: result.message ?? "Added to cart.",
    redirectTo: goCheckout ? "/checkout/address" : "/cart",
  };
}

export async function updateCartQuantityAction(
  _prev: CartActionState,
  formData: FormData,
): Promise<CartActionState> {
  const parsed = updateQuantitySchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid quantity." };
  }
  const result = await updateCartItemQuantity(parsed.data.itemId, parsed.data.quantity);
  if (!result.ok) return { error: result.error };
  revalidateCartPaths();
  return { ok: true };
}

export async function updateCartGiftAction(
  _prev: CartActionState,
  formData: FormData,
): Promise<CartActionState> {
  const parsed = updateGiftSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid gift options." };
  }
  const result = await updateCartItemGiftOptions({
    itemId: parsed.data.itemId,
    giftWrapping: parsed.data.giftWrapping,
    giftMessage: parsed.data.giftMessage,
  });
  if (!result.ok) return { error: result.error };
  revalidateCartPaths();
  return { ok: true, message: "Gift options updated." };
}

export async function removeCartItemAction(
  _prev: CartActionState,
  formData: FormData,
): Promise<CartActionState> {
  const itemId = String(formData.get("itemId") ?? "");
  if (!itemId) return { error: "Missing cart item." };
  const result = await removeCartItem(itemId);
  if (!result.ok) return { error: result.error };
  revalidateCartPaths();
  return { ok: true, message: "Item removed." };
}

export async function clearCartAction(
  _prev: CartActionState,
  _formData: FormData,
): Promise<CartActionState> {
  void _prev;
  void _formData;
  const result = await clearCart();
  if (!result.ok) return { error: result.error };
  revalidateCartPaths();
  return { ok: true, message: result.message };
}
