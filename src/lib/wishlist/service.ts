import "server-only";

import { prisma } from "@/lib/db/prisma";
import { getSession } from "@/lib/auth/session";
import { isCustomerSession } from "@/lib/auth/rbac";
import { addToCart } from "@/lib/cart/service";

export async function requireCustomerUserId(): Promise<string | null> {
  const session = await getSession();
  if (!isCustomerSession(session)) return null;
  return session!.userId;
}

export async function getOrCreateDefaultWishlist(userId: string) {
  return prisma.wishlist.upsert({
    where: { userId_name: { userId, name: "Default" } },
    update: {},
    create: { userId, name: "Default" },
  });
}

export async function addToWishlist(input: {
  productId: string;
  variantId?: string | null;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const userId = await requireCustomerUserId();
  if (!userId) return { ok: false, error: "Sign in to save wishlist items." };

  const product = await prisma.product.findFirst({
    where: { id: input.productId, deletedAt: null, status: "ACTIVE" },
  });
  if (!product) return { ok: false, error: "This product is not available." };

  const variantId = input.variantId ?? null;
  if (variantId) {
    const variant = await prisma.productVariant.findFirst({
      where: { id: variantId, productId: product.id, isActive: true },
    });
    if (!variant) return { ok: false, error: "This variant is not available." };
  }

  const wishlist = await getOrCreateDefaultWishlist(userId);
  try {
    await prisma.wishlistItem.create({
      data: {
        wishlistId: wishlist.id,
        productId: product.id,
        variantId,
      },
    });
  } catch {
    return { ok: false, error: "Already in your wishlist." };
  }
  return { ok: true };
}

export async function removeFromWishlist(
  itemId: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const userId = await requireCustomerUserId();
  if (!userId) return { ok: false, error: "Sign in required." };

  const item = await prisma.wishlistItem.findFirst({
    where: { id: itemId, wishlist: { userId } },
  });
  if (!item) return { ok: false, error: "Wishlist item not found." };
  await prisma.wishlistItem.delete({ where: { id: item.id } });
  return { ok: true };
}

export async function moveWishlistItemToCart(
  itemId: string,
): Promise<{ ok: true; message?: string } | { ok: false; error: string }> {
  const userId = await requireCustomerUserId();
  if (!userId) return { ok: false, error: "Sign in required." };

  const item = await prisma.wishlistItem.findFirst({
    where: { id: itemId, wishlist: { userId } },
    include: { product: { include: { variants: { where: { isActive: true }, take: 1 } } } },
  });
  if (!item) return { ok: false, error: "Wishlist item not found." };

  const variantId =
    item.variantId ?? item.product.variants[0]?.id ?? null;
  if (!variantId) {
    return { ok: false, error: "Select a variant on the product page first." };
  }

  if (item.product.isPersonalizable) {
    return {
      ok: false,
      error: "This gift needs personalization — open the product page to customize before adding to cart.",
    };
  }

  const added = await addToCart({
    productId: item.productId,
    variantId,
    quantity: 1,
  });
  if (!added.ok) return { ok: false, error: added.error };

  await prisma.wishlistItem.delete({ where: { id: item.id } });
  return { ok: true, message: "Moved to cart." };
}

export async function getWishlistView(userId: string) {
  const wishlist = await getOrCreateDefaultWishlist(userId);
  const items = await prisma.wishlistItem.findMany({
    where: { wishlistId: wishlist.id },
    include: {
      product: {
        include: {
          media: { where: { isPrimary: true }, take: 1 },
          variants: { where: { isActive: true }, orderBy: { sortOrder: "asc" }, take: 1 },
        },
      },
      variant: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return items.map((item) => {
    const available =
      item.product.status === "ACTIVE" && !item.product.deletedAt;
    const price = item.variant?.price ?? item.product.variants[0]?.price ?? item.product.basePrice;
    return {
      id: item.id,
      productId: item.productId,
      variantId: item.variantId,
      name: item.product.name,
      slug: item.product.slug,
      imageUrl: item.product.media[0]?.url ?? null,
      available,
      isPersonalizable: item.product.isPersonalizable,
      price: price.toFixed(2),
    };
  });
}

export async function countWishlistItems(userId: string): Promise<number> {
  const wishlist = await prisma.wishlist.findUnique({
    where: { userId_name: { userId, name: "Default" } },
  });
  if (!wishlist) return 0;
  return prisma.wishlistItem.count({ where: { wishlistId: wishlist.id } });
}
