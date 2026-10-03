import { getCartWishlistCounts } from "@/lib/cart/counts";
import { Header } from "@/components/layout/Header";

export async function HeaderWithCounts() {
  let counts = { cart: 0, wishlist: 0, orders: 0 };
  try {
    counts = await getCartWishlistCounts();
  } catch {
    counts = { cart: 0, wishlist: 0, orders: 0 };
  }
  return (
    <Header
      cartCount={counts.cart}
      wishlistCount={counts.wishlist}
      orderCount={counts.orders}
    />
  );
}
