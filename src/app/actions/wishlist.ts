"use server";

import { revalidatePath } from "next/cache";
import {
  addToWishlist,
  moveWishlistItemToCart,
  removeFromWishlist,
} from "@/lib/wishlist/service";
import { wishlistAddSchema, wishlistItemIdSchema } from "@/lib/validation/cart";

export type WishlistActionState = {
  error?: string;
  ok?: boolean;
  message?: string;
};

function revalidateWishlistPaths() {
  revalidatePath("/wishlist");
  revalidatePath("/cart");
  revalidatePath("/", "layout");
}

export async function addToWishlistAction(
  _prev: WishlistActionState,
  formData: FormData,
): Promise<WishlistActionState> {
  const parsed = wishlistAddSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid wishlist request." };
  }
  const result = await addToWishlist({
    productId: parsed.data.productId,
    variantId: parsed.data.variantId,
  });
  if (!result.ok) return { error: result.error };
  revalidateWishlistPaths();
  return { ok: true, message: "Saved to wishlist." };
}

export async function removeWishlistItemAction(
  _prev: WishlistActionState,
  formData: FormData,
): Promise<WishlistActionState> {
  const parsed = wishlistItemIdSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid item." };
  }
  const result = await removeFromWishlist(parsed.data.itemId);
  if (!result.ok) return { error: result.error };
  revalidateWishlistPaths();
  return { ok: true };
}

export async function moveWishlistToCartAction(
  _prev: WishlistActionState,
  formData: FormData,
): Promise<WishlistActionState> {
  const parsed = wishlistItemIdSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid item." };
  }
  const result = await moveWishlistItemToCart(parsed.data.itemId);
  if (!result.ok) return { error: result.error };
  revalidateWishlistPaths();
  return { ok: true, message: result.message ?? "Moved to cart." };
}
