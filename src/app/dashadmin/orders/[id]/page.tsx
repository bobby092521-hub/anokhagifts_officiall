import Link from "next/link";
import { notFound } from "next/navigation";
import { requirePermission } from "@/lib/auth/authorize";
import { PERMISSIONS } from "@/lib/auth/types";
import { prisma } from "@/lib/db/prisma";
import { decimalToString } from "@/lib/money";
import { formatINR } from "@/lib/utils";
import { buildPageMetadata } from "@/lib/seo";
import { auditCheckoutEvent } from "@/lib/checkout/audit";
import { getSession } from "@/lib/auth/session";
import { getOrderCustomerPhotos } from "@/lib/personalization/order-photos";
import { AdminOrderCustomerPhotos } from "@/components/admin/AdminOrderCustomerPhotos";

function paymentModeLabel(method: string | null | undefined): string {
  return method === "COD" ? "Cash on Delivery" : "Prepaid";
}

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return buildPageMetadata({
    title: `Order ${id}`,
    description: "Admin order detail",
    path: `/dashadmin/orders/${id}`,
    noIndex: true,
  });
}

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requirePermission(PERMISSIONS.ORDER_VIEW);
  const { id } = await params;
  const order = await prisma.order.findFirst({
    where: { OR: [{ orderNumber: id }, { id }] },
    include: {
      items: true,
      payments: true,
      statusHistory: { orderBy: { createdAt: "asc" } },
      shipments: {
        orderBy: { createdAt: "desc" },
        include: {
          trackingEvents: { orderBy: { eventAt: "desc" } },
        },
      },
      user: {
        select: {
          id: true,
          publicCustomerCode: true,
          firstName: true,
          lastName: true,
          email: true,
          mobile: true,
        },
      },
    },
  });
  if (!order) notFound();

  const session = await getSession();
  await auditCheckoutEvent({
    actorId: session?.userId,
    entityType: "Order",
    entityId: order.id,
    event: "admin_order_viewed",
    metadata: { orderNumber: order.orderNumber },
  });

  const customerPhotos = await getOrderCustomerPhotos(order.items);

  return (
    <div className="space-y-6">
      <div>
        <Link href="/dashadmin/orders" className="text-sm font-semibold text-brand-blue">
          ← Orders
        </Link>
        <h1 className="mt-2 font-heading text-3xl text-brand-blue">{order.orderNumber}</h1>
        <p className="text-sm text-muted">
          {order.status} · {paymentModeLabel(order.paymentMethodSnapshot)} ·{" "}
          {order.userId ? "Customer" : "Guest"} ·{" "}
          {formatINR(Number(decimalToString(order.grandTotal) ?? 0))}
        </p>
      </div>

      <section className="rounded-brand-md border border-soft-border bg-white p-4">
        <h2 className="font-semibold">Customer</h2>
        <dl className="mt-2 grid gap-2 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-muted">Name</dt>
            <dd className="font-medium text-charcoal">
              {order.user
                ? `${order.user.firstName} ${order.user.lastName}`
                : order.customerNameSnapshot || "—"}
            </dd>
          </div>
          <div>
            <dt className="text-muted">Code</dt>
            <dd className="font-medium text-charcoal">
              {order.user?.publicCustomerCode ?? "—"}
            </dd>
          </div>
          <div>
            <dt className="text-muted">Email</dt>
            <dd className="font-medium text-charcoal">
              {order.user?.email ?? order.customerEmailSnapshot ?? "—"}
            </dd>
          </div>
          <div>
            <dt className="text-muted">Mobile</dt>
            <dd className="font-medium text-charcoal">
              {order.user?.mobile ?? order.customerMobileSnapshot ?? "—"}
            </dd>
          </div>
        </dl>
      </section>

      <section className="rounded-brand-md border border-soft-border bg-white p-4">
        <h2 className="font-semibold">Payment mode</h2>
        <p className="mt-2 text-sm font-semibold text-brand-blue">
          {paymentModeLabel(order.paymentMethodSnapshot)}
        </p>
        {order.paymentMethodSnapshot === "COD" ? (
          <p className="mt-1 text-sm text-muted">
            An extra ₹50 is paid online. The prepaid order amount is collected in cash at delivery
            {(() => {
              const due = (
                order.shippingRuleSnapshot as { amountDueOnDelivery?: string } | null
              )?.amountDueOnDelivery;
              return due ? `: ${formatINR(Number(due))}` : ".";
            })()}
          </p>
        ) : (
          <p className="mt-1 text-sm text-muted">Full order amount is paid online.</p>
        )}
      </section>

      <section>
        <h2 className="font-semibold">Items</h2>
        <ul className="mt-2 space-y-2 text-sm">
          {order.items.map((item) => (
            <li key={item.id} className="rounded-brand-sm border border-soft-border p-3">
              {item.productName} · {item.sku} · qty {item.quantity} ·{" "}
              {formatINR(Number(decimalToString(item.lineTotal) ?? 0))}
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-brand-md border border-soft-border bg-white p-4">
        <h2 className="font-semibold text-charcoal">Shipment & Tracking</h2>
        {order.shipments.length ? (
          <div className="mt-3 space-y-4 text-sm">
            {order.shipments.map((s) => (
              <div key={s.id} className="rounded-brand-sm border border-soft-border p-3 bg-surface">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-medium text-brand-blue">
                    <Link
                      href={`/dashadmin/fulfilment/shipments/${s.publicId}`}
                      className="hover:underline"
                    >
                      Shipment ID: {s.publicId}
                    </Link>
                  </p>
                  <span className="rounded bg-blue-100 px-2 py-0.5 text-xs font-semibold text-blue-800">
                    {s.status.replaceAll("_", " ")}
                  </span>
                </div>
                <p className="mt-2 text-muted">
                  Courier: <strong className="text-charcoal">{s.courierName ?? "Not assigned"}</strong>
                  {s.awbNumber ? (
                    <>
                      {" "}· AWB Code: <strong className="text-charcoal">{s.awbNumber}</strong>
                    </>
                  ) : (
                    " · AWB Pending"
                  )}
                </p>

                {s.trackingEvents.length ? (
                  <div className="mt-3 border-t border-soft-border pt-3">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                      Tracking Timeline ({s.trackingEvents.length} updates)
                    </p>
                    <ol className="mt-2 space-y-1 text-xs text-muted">
                      {s.trackingEvents.map((e) => (
                        <li key={e.id} className="flex justify-between">
                          <span>
                            {e.eventAt.toLocaleString("en-IN")} —{" "}
                            <strong className="text-charcoal font-medium">
                              {(e.normalizedStatus ?? e.status).replaceAll("_", " ")}
                            </strong>
                            {e.location ? ` (${e.location})` : ""}
                            {e.description ? `: ${e.description}` : ""}
                          </span>
                        </li>
                      ))}
                    </ol>
                  </div>
                ) : (
                  <p className="mt-2 text-xs text-muted">No live tracking scans received yet from courier.</p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-2 rounded-brand-sm border border-dashed border-amber-300 bg-amber-50/50 p-3 text-sm text-amber-800">
            <p className="font-medium">No Shipment Created Yet</p>
            <p className="mt-1 text-xs text-amber-700">
              This order has not been dispatched or registered with courier yet. Once production completes, create a shipment from{" "}
              <Link href={`/dashadmin/fulfilment/orders/${order.orderNumber}`} className="font-semibold underline">
                Fulfilment &rarr; Order #{order.orderNumber}
              </Link>.
            </p>
          </div>
        )}
      </section>

      <section>
        <h2 className="font-semibold">Customer photos for production</h2>
        <p className="mt-1 text-sm text-muted">
          Download these images to place on the customer&apos;s selected frames.
        </p>
        <div className="mt-3">
          <AdminOrderCustomerPhotos photos={customerPhotos} />
        </div>
      </section>

      <section>
        <h2 className="font-semibold">Payments</h2>
        <ul className="mt-2 space-y-2 text-sm">
          {order.payments.map((payment) => (
            <li key={payment.id}>
              <Link
                href={`/dashadmin/payments/${payment.publicId}`}
                className="text-brand-blue hover:underline"
              >
                {payment.publicId}
              </Link>{" "}
              · {paymentModeLabel(payment.method)} · {payment.status}
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2 className="font-semibold">Status history</h2>
        <ol className="mt-2 space-y-1 text-sm">
          {order.statusHistory.map((h) => (
            <li key={h.id}>
              {h.createdAt.toISOString()} · {h.previousStatus ?? "—"} → {h.newStatus}
              {h.isCustomerVisible ? "" : " (internal)"}
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
