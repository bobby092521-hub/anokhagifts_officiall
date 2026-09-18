import { getCartWishlistCounts } from "@/lib/cart/counts";
import { Header } from "@/components/layout/Header";

export async function HeaderWithCounts() {
  let counts = { cart: 0, wishlist: 0 };
  try {
    counts = await getCartWishlistCounts();
  } catch (err) {
    console.warn("[header] cart/wishlist counts unavailable", err);
  }
  return <Header cartCount={counts.cart} wishlistCount={counts.wishlist} />;
}
