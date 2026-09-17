import Link from "next/link";
import { redirect } from "next/navigation";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { CheckoutProgress } from "@/components/checkout/CheckoutProgress";
import { CheckoutPaymentPanel } from "@/components/checkout/CheckoutPaymentPanel";
import { resolveCartIdentity } from "@/lib/cart/context";
import { validateCheckoutEligibility } from "@/lib/checkout/eligibility";
import { previewCheckoutTotalsAction, readCheckoutSession } from "@/app/actions/checkout";
import { buildPageMetadata } from "@/lib/seo";
import { formatINR } from "@/lib/utils";
import type { CheckoutTotalsBreakdown } from "@/lib/checkout/totals";
import { generateIdempotencyKey } from "@/lib/checkout/attempt";

export const dynamic = "force-dynamic";
export const metadata = buildPageMetadata({
  title: "Payment",
  description: "Pay securely with Razorpay or choose Cash on Delivery.",
  path: "/checkout/payment",
  noIndex: true,
});

export default async function CheckoutPaymentPage() {
  const identity = await resolveCartIdentity();
  const eligibility = await validateCheckoutEligibility(identity);
  if (!eligibility.ok) redirect("/checkout");
  const session = await readCheckoutSession();
  if (!session?.shipping || !session?.contact) redirect("/checkout/address");

  const totals = await previewCheckoutTotalsAction("RAZORPAY");
  if (!totals.ok || !totals.breakdown) redirect("/checkout/review");
  const breakdown = totals.breakdown as CheckoutTotalsBreakdown;
  const idempotencyKey = generateIdempotencyKey();

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Checkout", href: "/checkout" },
          { label: "Payment" },
        ]}
      />
      <section className="container-brand pb-20 pt-4">
        <CheckoutProgress step="payment" />
        <h1 className="font-heading text-hero text-brand-blue">Payment</h1>
        <p className="mt-3 text-muted">
          Payable now: <strong>{formatINR(Number(breakdown.grandTotal))}</strong>. Card and UPI
          details are collected only inside Razorpay Checkout.
        </p>
        {!breakdown.cod.eligible ? (
          <p className="mt-4 text-sm text-muted" role="status">
            COD unavailable: {breakdown.cod.reasons.join(" ")}
          </p>
        ) : null}
        <div className="mt-8 max-w-xl">
          <CheckoutPaymentPanel
            pricingHash={breakdown.pricingHash}
            idempotencyKey={idempotencyKey}
            grandTotal={breakdown.grandTotal}
            codEligible={breakdown.cod.eligible}
          />
        </div>
        <p className="mt-6 text-sm">
          <Link href="/checkout/review" className="font-semibold text-brand-blue hover:underline">
            ← Back to review
          </Link>
        </p>
      </section>
    </div>
  );
}
