import Link from "next/link";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { CheckoutProgress } from "@/components/checkout/CheckoutProgress";
import { checkCheckoutPaymentStatusAction } from "@/app/actions/checkout";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const metadata = buildPageMetadata({
  title: "Payment result",
  description: "Checkout payment status.",
  path: "/checkout/result",
  noIndex: true,
});

export default async function CheckoutResultPage({
  searchParams,
}: {
  searchParams: Promise<{ attempt?: string }>;
}) {
  const params = await searchParams;
  const attemptPublicId = params.attempt?.trim() ?? "";
  const status = attemptPublicId
    ? await checkCheckoutPaymentStatusAction(attemptPublicId)
    : { ok: false as const, error: "Missing checkout reference." };

  const paymentStatus = status.paymentStatus;
  const orderStatus = status.orderStatus;
  const success =
    paymentStatus === "CAPTURED" ||
    orderStatus === "CONFIRMED" ||
    orderStatus === "PAID";
  const pending =
    paymentStatus === "PENDING" ||
    paymentStatus === "CREATED" ||
    orderStatus === "PENDING_PAYMENT";

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Checkout", href: "/checkout" },
          { label: "Result" },
        ]}
      />
      <section className="container-brand pb-20 pt-4">
        <CheckoutProgress step="result" />
        <h1 className="font-heading text-hero text-brand-blue">
          {success
            ? "Order confirmed"
            : pending
              ? "Payment verification pending"
              : "Payment not completed"}
        </h1>
        <p className="mt-3 max-w-2xl text-muted" role="status" aria-live="polite">
          {success
            ? "Your payment was verified on the server."
            : pending
              ? "We have not confirmed the final payment status yet. If you completed payment, wait a moment and refresh — do not pay again."
              : status.error ??
                "No successful payment was verified. You can return to payment and try again."}
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          {success && status.orderNumber ? (
            <Link
              href={`/order-confirmation/${encodeURIComponent(status.orderNumber)}`}
              className="btn-tap inline-flex rounded-full bg-brand-blue px-6 py-3 font-semibold text-white"
            >
              View confirmation
            </Link>
          ) : null}
          {!success ? (
            <Link
              href="/checkout/payment"
              className="btn-tap inline-flex rounded-full bg-brand-blue px-6 py-3 font-semibold text-white"
            >
              Return to payment
            </Link>
          ) : null}
          <Link
            href="/cart"
            className="btn-tap inline-flex rounded-full border-2 border-brand-blue px-6 py-3 font-semibold text-brand-blue"
          >
            Cart
          </Link>
        </div>
      </section>
    </div>
  );
}
