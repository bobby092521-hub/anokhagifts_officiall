import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { CartView } from "@/components/cart/CartView";
import { getCartView } from "@/lib/cart/service";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildPageMetadata({
  title: "Your cart",
  description: "Review gifts in your Anokha Gift cart, then order on WhatsApp.",
  path: "/cart",
  noIndex: true,
});

export default async function CartPage() {
  const cart = await getCartView();

  return (
    <div>
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Cart" }]} />
      <section className="container-brand pb-16 pt-4">
        <CartView
          cart={
            cart ?? {
              currency: "INR",
              itemCount: 0,
              subtotal: "0.00",
              priceChanged: false,
              giftWrapChargeDefault: "49.00",
              lines: [],
            }
          }
        />
      </section>
    </div>
  );
}
