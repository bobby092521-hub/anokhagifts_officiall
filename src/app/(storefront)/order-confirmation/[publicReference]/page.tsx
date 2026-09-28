import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { prisma } from "@/lib/db/prisma";
import { getSession } from "@/lib/auth/session";
import { isCustomerSession } from "@/lib/auth/permissions";
import {
  guestOrderTokensMatch,
  readGuestOrderAccessToken,
} from "@/lib/checkout/guest-access";
import { decimalToString } from "@/lib/money";
import { formatINR } from "@/lib/utils";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ publicReference: string }>;
}) {
  const { publicReference } = await params;
  return buildPageMetadata({
    title: `Order ${publicReference}`,
    description: "Order confirmation",
    path: `/order-confirmation/${publicReference}`,
    noIndex: true,
  });
}

export default async function OrderConfirmationPage({
  params,
}: {
  params: Promise<{ publicReference: string }>;
}) {
  const { publicReference } = await params;
  const order = await prisma.order.findUnique({
    where: { orderNumber: publicReference },
    include: {
      items: true,
      payments: { orderBy: { createdAt: "desc" }, take: 1 },
      statusHistory: {
        where: { isCustomerVisible: true },
        orderBy: { createdAt: "asc" },
      },
    },
  });
  if (!order || order.status === "DRAFT") notFound();

  const session = await getSession();
  let allowed = false;
  if (isCustomerSession(session) && order.userId === session!.userId) {
    allowed = true;
  } else if (order.guestAccessTokenHash) {
    const token = await readGuestOrderAccessToken();
    if (token && guestOrderTokensMatch(token, order.guestAccessTokenHash)) {
      allowed = true;
    }
  }
  if (!allowed) notFound();

  const payment = order.payments[0];
  const shipping = order.shippingAddressSnapshot as {
    fullName?: string;
    line1?: string;
    city?: string;
    state?: string;
    pinCode?: string;
  } | null;
  const codAdvance =
    payment?.method === "COD"
      ? Number(
          (order.shippingRuleSnapshot as { codAdvanceInr?: string } | null)?.codAdvanceInr ?? 0,
        )
      : 0;
  const shippingShown = Math.max(
    0,
    Number(decimalToString(order.shippingAmount) ?? 0) - codAdvance,
  );

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Order confirmation" },
        ]}
      />
      <section className="container-brand pb-20 pt-4">
        <h1 className="font-heading text-hero text-brand-blue">Thank you</h1>
        <p className="mt-3 text-muted">
          Order <span className="font-semibold text-charcoal">{order.orderNumber}</span> ·{" "}
          {(order.placedAt ?? order.createdAt).toLocaleString("en-IN")}
        </p>
        <p className="mt-2 text-sm" role="status">
          Status: {order.status.replaceAll("_", " ")}
          {payment
            ? ` · Payment: ${payment.method === "COD" ? "Cash on Delivery" : "Prepaid"} (${payment.status.replaceAll("_", " ")})`
            : null}
        </p>
        {payment?.method === "COD" ? (
          <div className="mt-3 space-y-1 rounded-brand-md border border-soft-border bg-warm-ivory px-4 py-3 text-sm">
            <p>
              Delivery charge paid now:{" "}
              <strong>{formatINR(Number(decimalToString(payment.amount) ?? 0))}</strong>
            </p>
            <p>
              Please keep{" "}
              <strong>
                {formatINR(
                  Number(
                    (
                      order.shippingRuleSnapshot as { amountDueOnDelivery?: string } | null
                    )?.amountDueOnDelivery ?? 0,
                  ),
                )}
              </strong>{" "}
              ready in cash when your order arrives. This is the same amount as Prepaid.
            </p>
          </div>
        ) : null}

        <div className="mt-10 grid gap-8 lg:grid-cols-2">
          <div>
            <h2 className="font-heading text-xl text-brand-blue">Items</h2>
            <ul className="mt-3 divide-y divide-soft-border rounded-brand-lg border border-soft-border">
              {order.items.map((item) => (
                <li key={item.id} className="px-4 py-3 text-sm">
                  <p className="font-semibold">{item.productName}</p>
                  <p className="text-muted">
                    {item.variantName} · Qty {item.quantity} ·{" "}
                    {formatINR(Number(decimalToString(item.lineTotal) ?? 0))}
                  </p>
                </li>
              ))}
            </ul>
          </div>
          <div className="space-y-6">
            <div>
              <h2 className="font-heading text-xl text-brand-blue">Shipping</h2>
              <p className="mt-2 text-sm">
                {shipping?.fullName}
                <br />
                {shipping?.line1}
                <br />
                {shipping?.city}, {shipping?.state} {shipping?.pinCode}
              </p>
            </div>
            <div>
              <h2 className="font-heading text-xl text-brand-blue">Totals</h2>
              <dl className="mt-2 space-y-1 text-sm">
                <div className="flex justify-between gap-4">
                  <dt>Subtotal</dt>
                  <dd>{formatINR(Number(decimalToString(order.subtotal) ?? 0))}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt>Discount</dt>
                  <dd>{formatINR(Number(decimalToString(order.discountAmount) ?? 0))}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt>Shipping</dt>
                  <dd>{formatINR(shippingShown)}</dd>
                </div>
                {codAdvance > 0 ? (
                  <div className="flex justify-between gap-4">
                    <dt>Cash on Delivery charge</dt>
                    <dd>{formatINR(codAdvance)}</dd>
                  </div>
                ) : null}
                <div className="flex justify-between gap-4">
                  <dt>Tax</dt>
                  <dd>{formatINR(Number(decimalToString(order.taxAmount) ?? 0))}</dd>
                </div>
                <div className="flex justify-between gap-4 font-semibold">
                  <dt>Grand total</dt>
                  <dd>{formatINR(Number(decimalToString(order.grandTotal) ?? 0))}</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap gap-3">
          {isCustomerSession(session) ? (
            <Link
              href="/account/orders"
              className="font-semibold text-brand-blue hover:underline"
            >
              View order history
            </Link>
          ) : null}
          <Link href="/shop" className="font-semibold text-brand-blue hover:underline">
            Continue shopping
          </Link>
        </div>
      </section>
    </div>
  );
}
