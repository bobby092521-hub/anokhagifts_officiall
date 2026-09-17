import Link from "next/link";
import { redirect } from "next/navigation";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { CheckoutProgress } from "@/components/checkout/CheckoutProgress";
import { resolveCartIdentity } from "@/lib/cart/context";
import { validateCheckoutEligibility } from "@/lib/checkout/eligibility";
import { readCheckoutSession, previewCheckoutTotalsAction } from "@/app/actions/checkout";
import { buildPageMetadata } from "@/lib/seo";
import { formatINR } from "@/lib/utils";
import type { CheckoutTotalsBreakdown } from "@/lib/checkout/totals";

export const dynamic = "force-dynamic";
export const metadata = buildPageMetadata({
  title: "Review order",
  description: "Review totals before payment.",
  path: "/checkout/review",
  noIndex: true,
});

export default async function CheckoutReviewPage() {
  const identity = await resolveCartIdentity();
  const eligibility = await validateCheckoutEligibility(identity);
  if (!eligibility.ok) redirect("/checkout");
  const session = await readCheckoutSession();
  if (!session?.shipping || !session?.contact) redirect("/checkout/address");

  const totals = await previewCheckoutTotalsAction("RAZORPAY");
  if (!totals.ok || !totals.breakdown) {
    return (
      <section className="container-brand py-16">
        <h1 className="font-heading text-hero text-brand-blue">Review</h1>
        <p role="alert" className="mt-4 text-red-700">
          {totals.error ?? "Unable to calculate totals."}
        </p>
        <Link href="/checkout/address" className="mt-6 inline-block font-semibold text-brand-blue">
          ← Edit address
        </Link>
      </section>
    );
  }

  const breakdown = totals.breakdown as CheckoutTotalsBreakdown;
  const contact = session.contact as { fullName: string; email: string; mobile: string };
  const shipping = session.shipping as {
    fullName: string;
    line1: string;
    city: string;
    state: string;
    pinCode: string;
  };

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Checkout", href: "/checkout" },
          { label: "Review" },
        ]}
      />
      <section className="container-brand pb-20 pt-4">
        <CheckoutProgress step="review" />
        <h1 className="font-heading text-hero text-brand-blue">Review your order</h1>
        <p className="mt-3 text-muted">
          Prices, tax and shipping are calculated on the server. Browser totals are ignored.
        </p>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-6">
            <div>
              <h2 className="font-heading text-xl text-brand-blue">Contact</h2>
              <p className="mt-2 text-sm">
                {contact.fullName}
                <br />
                {contact.email}
                <br />
                {contact.mobile}
              </p>
            </div>
            <div>
              <h2 className="font-heading text-xl text-brand-blue">Ship to</h2>
              <p className="mt-2 text-sm">
                {shipping.fullName}
                <br />
                {shipping.line1}
                <br />
                {shipping.city}, {shipping.state} {shipping.pinCode}
              </p>
            </div>
            <div>
              <h2 className="font-heading text-xl text-brand-blue">Items</h2>
              <ul className="mt-3 divide-y divide-soft-border rounded-brand-lg border border-soft-border bg-surface">
                {breakdown.lines.map((line) => {
                  const item = eligibility.cart.items.find((i) => i.id === line.cartItemId);
                  return (
                    <li key={line.cartItemId} className="px-4 py-3 text-sm">
                      <p className="font-semibold">{item?.product.name ?? "Item"}</p>
                      <p className="text-muted">
                        Qty {line.quantity} · Line {formatINR(Number(line.lineTotal))}
                      </p>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          <aside className="rounded-brand-lg border border-soft-border bg-warm-ivory-deep/40 p-5">
            <h2 className="font-heading text-xl text-brand-blue">Order summary</h2>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between gap-4">
                <dt>Subtotal</dt>
                <dd>{formatINR(Number(breakdown.subtotal))}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt>Discount{breakdown.couponCode ? ` (${breakdown.couponCode})` : ""}</dt>
                <dd>−{formatINR(Number(breakdown.discountAmount))}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt>Shipping</dt>
                <dd>{formatINR(Number(breakdown.shippingAmount))}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt>Tax (GST)</dt>
                <dd>{formatINR(Number(breakdown.tax.taxTotal))}</dd>
              </div>
              <div className="flex justify-between gap-4 border-t border-soft-border pt-2 text-base font-semibold">
                <dt>Grand total</dt>
                <dd>{formatINR(Number(breakdown.grandTotal))}</dd>
              </div>
            </dl>
            <p className="mt-3 text-xs text-muted">
              Tax mode: {breakdown.tax.supplyType === "INTRA" ? "CGST+SGST" : "IGST"} · Seller{" "}
              {breakdown.tax.sellerStateCode} → {breakdown.tax.destinationStateCode}
            </p>
            <Link
              href="/checkout/payment"
              className="btn-tap mt-6 inline-flex w-full items-center justify-center rounded-full bg-brand-blue px-6 py-3 font-semibold text-white"
            >
              Continue to payment
            </Link>
            <Link
              href="/checkout/address"
              className="mt-3 block text-center text-sm font-semibold text-brand-blue hover:underline"
            >
              Edit address
            </Link>
          </aside>
        </div>
      </section>
    </div>
  );
}
