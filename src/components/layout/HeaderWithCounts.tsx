import { getCartWishlistCounts } from "@/lib/cart/counts";
import { Header } from "@/components/layout/Header";

export async function HeaderWithCounts() {
  const counts = await getCartWishlistCounts();
  return <Header cartCount={counts.cart} wishlistCount={counts.wishlist} />;
}
