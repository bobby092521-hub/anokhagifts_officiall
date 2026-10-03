import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { AccountNav } from "@/components/account/AccountNav";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { prisma } from "@/lib/db/prisma";
import { getSession } from "@/lib/auth/session";
import { isCustomerSession } from "@/lib/auth/permissions";
import { decimalToString } from "@/lib/money";
import { formatINR } from "@/lib/utils";
import { buildPageMetadata } from "@/lib/seo";
import { maskAwb } from "@/lib/customer/tracking-display";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ publicOrderNumber: string }>;
}) {
  const { publicOrderNumber } = await params;
  return buildPageMetadata({
    title: `Order ${publicOrderNumber}`,
    description: "Order details",
    path: `/account/orders/${publicOrderNumber}`,
    noIndex: true,
  });
}

export default async function AccountOrderDetailPage({
  params,
}: {
  params: Promise<{ publicOrderNumber: string }>;
}) {
  const session = await getSession();
  if (!isCustomerSession(session)) {
    redirect("/login?next=/account/orders");
  }
  const { publicOrderNumber } = await params;
  const order = await prisma.order.findFirst({
    where: {
      orderNumber: publicOrderNumber,
      userId: session!.userId,
      status: { not: "DRAFT" },
    },
    include: {
      items: true,
      payments: { orderBy: { createdAt: "desc" }, take: 1 },
      statusHistory: {
        where: { isCustomerVisible: true },
        orderBy: { createdAt: "asc" },
      },
      shipments: {
        orderBy: { createdAt: "desc" },
        include: {
          trackingEvents: {
            where: { isCustomerVisible: true },
            orderBy: { eventAt: "asc" },
          },
        },
      },
      invoices: { where: { status: "ISSUED" }, take: 1 },
    },
  });
  if (!order) notFound();
  const payment = order.payments[0];
  const shipment = order.shipments[0];

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Account", href: "/account" },
          { label: "My Orders", href: "/account/orders" },
          { label: order.orderNumber },
        ]}
      />
      <section className="container-brand pb-20 pt-4">
        <h1 className="font-heading text-hero text-brand-blue">{order.orderNumber}</h1>
        <AccountNav />
        <p className="mt-2 text-muted">
          {(order.placedAt ?? order.createdAt).toLocaleString("en-IN")} ·{" "}
          {order.status.replaceAll("_", " ")}
          {payment
            ? ` · ${payment.method === "COD" ? "Cash on Delivery" : "Prepaid"} / ${payment.status.replaceAll("_", " ")}`
            : null}
        </p>
        <p className="mt-1 text-sm text-muted">
          Production: {order.productionStatus.replaceAll("_", " ")}
        </p>
        <p className="mt-2 text-sm text-muted">
          Product price{" "}
          <span className="font-semibold text-charcoal">
            {formatINR(
              Math.max(
                0,
                Number(decimalToString(order.subtotal) ?? 0) -
                  Number(decimalToString(order.discountAmount) ?? 0),
              ),
            )}
          </span>
          <span className="mx-2">·</span>
          Paid{" "}
          <span className="font-semibold text-charcoal">
            {formatINR(
              payment &&
                (payment.status === "CAPTURED" ||
                  payment.status === "PARTIALLY_REFUNDED" ||
                  payment.status === "REFUNDED")
                ? Number(decimalToString(payment.amount) ?? 0)
                : 0,
            )}
          </span>
        </p>

        {order.invoices[0] ? (
          <p className="mt-4 text-sm">
            <Link
              href={`/api/documents/invoice/${order.invoices[0].id}`}
              className="font-semibold text-brand-blue hover:underline"
            >
              Download tax invoice ({order.invoices[0].invoiceNumber})
            </Link>
          </p>
        ) : null}

        {shipment ? (
          <div className="mt-8 rounded-brand-lg border border-soft-border p-4">
            <h2 className="font-heading text-xl text-brand-blue">Shipment</h2>
            <p className="mt-2 text-sm text-muted">
              {shipment.courierName ?? "Courier"} · {shipment.status.replaceAll("_", " ")}
              {shipment.awbNumber ? ` · AWB ${maskAwb(shipment.awbNumber)}` : ""}
            </p>
            {shipment.trackingEvents.length ? (
              <ol className="mt-4 space-y-2 text-sm">
                {shipment.trackingEvents.map((e) => (
                  <li key={e.id}>
                    {e.eventAt.toLocaleString("en-IN")} —{" "}
                    {(e.normalizedStatus ?? e.status).replaceAll("_", " ")}
                    {e.description ? `: ${e.description}` : ""}
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-2 text-sm text-muted">Tracking updates will appear here.</p>
            )}
          </div>
        ) : null}

        <ul className="mt-8 divide-y divide-soft-border rounded-brand-lg border border-soft-border">
          {order.items.map((item) => (
            <li key={item.id} className="px-4 py-3 text-sm">
              <p className="font-semibold">{item.productName}</p>
              <p className="text-muted">
                Qty {item.quantity} · {formatINR(Number(decimalToString(item.lineTotal) ?? 0))}
                {item.productionStatus !== "NOT_REQUIRED"
                  ? ` · Production ${item.productionStatus.replaceAll("_", " ")}`
                  : ""}
              </p>
            </li>
          ))}
        </ul>
        <h2 className="mt-10 font-heading text-xl text-brand-blue">Status timeline</h2>
        <ol className="mt-3 space-y-2 text-sm">
          {order.statusHistory.map((entry) => (
            <li key={entry.id}>
              {entry.createdAt.toLocaleString("en-IN")} —{" "}
              {entry.reason ?? entry.newStatus.replaceAll("_", " ")}
            </li>
          ))}
        </ol>
        <p className="mt-8">
          <Link href="/account/orders" className="font-semibold text-brand-blue hover:underline">
            ← My Orders
          </Link>
        </p>
      </section>
    </div>
  );
}
