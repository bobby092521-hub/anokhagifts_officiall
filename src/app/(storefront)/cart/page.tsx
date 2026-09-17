import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { CartView } from "@/components/cart/CartView";
import { getCartView } from "@/lib/cart/service";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildPageMetadata({
  title: "Your cart",
  description: "Review gifts in your Anokha Gift cart before checkout.",
  path: "/cart",
  noIndex: true,
});

export default async function CartPage() {
  const cart = await getCartView();

  return (
    <div>
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Cart" }]} />
      <section className="container-brand pb-16 pt-4">
        <h1 className="font-heading text-hero text-brand-blue">Your cart</h1>
        <p className="mt-2 text-muted">Review quantities, gift wrap, and personalization before checkout.</p>
        <div className="mt-10">
          {cart ? (
            <CartView cart={cart} />
          ) : (
            <CartView
              cart={{
                currency: "INR",
                itemCount: 0,
                subtotal: "0.00",
                priceChanged: false,
                giftWrapChargeDefault: "49.00",
                lines: [],
              }}
            />
          )}
        </div>
      </section>
    </div>
  );
}
