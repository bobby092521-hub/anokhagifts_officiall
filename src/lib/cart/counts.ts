import "server-only";

import { prisma } from "@/lib/db/prisma";
import { getSession } from "@/lib/auth/session";
import { isCustomerSession } from "@/lib/auth/rbac";
import { findActiveCart, getGuestTokenHashFromCookie } from "@/lib/cart/context";
import { isStaticCartMode, staticCountCartItems } from "@/lib/cart/static-cart";
import { countWishlistItems } from "@/lib/wishlist/service";

export type CartWishlistCounts = {
  cart: number;
  wishlist: number;
  orders: number;
};

export async function countCustomerOrders(userId: string): Promise<number> {
  return prisma.order.count({
    where: { userId, status: { not: "DRAFT" } },
  });
}

/** Read-only counts for header — never creates a guest cart. */
export async function getCartWishlistCounts(): Promise<CartWishlistCounts> {
  if (isStaticCartMode()) {
    return { cart: await staticCountCartItems(), wishlist: 0, orders: 0 };
  }

  const session = await getSession();
  if (isCustomerSession(session)) {
    const userId = session!.userId;
    const cart = await findActiveCart(prisma, { kind: "customer", userId });
    const cartCount = cart
      ? ((await prisma.cartItem.aggregate({
          where: { cartId: cart.id },
          _sum: { quantity: true },
        }))._sum.quantity ?? 0)
      : 0;
    const wishlist = await countWishlistItems(userId);
    const orders = await countCustomerOrders(userId);
    return { cart: cartCount, wishlist, orders };
  }

  const guestHash = await getGuestTokenHashFromCookie();
  if (!guestHash) {
    return { cart: 0, wishlist: 0, orders: 0 };
  }

  const cart = await findActiveCart(prisma, {
    kind: "guest",
    tokenHash: guestHash,
    rawToken: "",
  });
  const cartCount = cart
    ? ((await prisma.cartItem.aggregate({
        where: { cartId: cart.id },
        _sum: { quantity: true },
      }))._sum.quantity ?? 0)
    : 0;

  return { cart: cartCount, wishlist: 0, orders: 0 };
}
