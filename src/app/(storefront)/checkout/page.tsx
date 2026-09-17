import Link from "next/link";
import { redirect } from "next/navigation";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { resolveCartIdentity } from "@/lib/cart/context";
import { validateCheckoutEligibility } from "@/lib/checkout/eligibility";
import { buildPageMetadata } from "@/lib/seo";
import { CheckoutProgress } from "@/components/checkout/CheckoutProgress";

export const dynamic = "force-dynamic";
export const metadata = buildPageMetadata({
  title: "Checkout",
  description: "Secure checkout for Anokha Gift.",
  path: "/checkout",
  noIndex: true,
});

export default async function CheckoutPage() {
  const identity = await resolveCartIdentity();
  const eligibility = await validateCheckoutEligibility(identity);
  if (eligibility.ok) {
    redirect("/checkout/address");
  }

  return (
    <div>
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Checkout" }]} />
      <section className="container-brand pb-20 pt-4">
        <CheckoutProgress step="cart" />
        <h1 className="font-heading text-hero text-brand-blue">Checkout</h1>
        <p className="mt-3 text-muted">We could not start checkout with your current cart.</p>
        <ul className="mt-6 list-disc space-y-2 pl-5 text-charcoal" role="alert">
          {eligibility.errors.map((error) => (
            <li key={error.code + (error.cartItemId ?? "")}>{error.message}</li>
          ))}
        </ul>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/cart" className="btn-tap inline-flex rounded-brand-sm bg-brand-blue px-4 py-2 font-semibold text-white">
            Return to cart
          </Link>
          <Link href="/shop" className="btn-tap inline-flex rounded-brand-sm border border-soft-border px-4 py-2 font-semibold text-brand-blue">
            Continue shopping
          </Link>
        </div>
      </section>
    </div>
  );
}
