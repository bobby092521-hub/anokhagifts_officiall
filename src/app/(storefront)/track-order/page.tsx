import { redirect } from "next/navigation";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { Alert } from "@/components/ui/Alert";
import { ButtonLink } from "@/components/ui/Button";
import { prisma } from "@/lib/db/prisma";
import { getSession } from "@/lib/auth/session";
import { isCustomerSession } from "@/lib/auth/permissions";
import { decimalToString } from "@/lib/money";
import { formatINR } from "@/lib/utils";
import { buildPageMetadata } from "@/lib/seo";
import { maskAwb } from "@/lib/customer/tracking-display";

export const metadata = buildPageMetadata({
  title: "Track order",
  description: "Track your Anokha Gift order status after signing in.",
  path: "/track-order",
  noIndex: true,
});

type SearchParams = Promise<{ order?: string }>;

export default async function TrackOrderPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const session = await getSession();
  if (!isCustomerSession(session)) {
    redirect("/login?next=/track-order");
  }

  const params = await searchParams;
  const orderNumber = params.order?.trim();

  const order = orderNumber
    ? await prisma.order.findFirst({
        where: {
          orderNumber,
          userId: session!.userId,
        },
        include: {
          statusHistory: {
            orderBy: { createdAt: "desc" },
            take: 10,
            where: { isCustomerVisible: true },
          },
          shipments: {
            orderBy: { createdAt: "desc" },
            take: 1,
            include: {
              trackingEvents: {
                where: { isCustomerVisible: true },
                orderBy: { eventAt: "asc" },
              },
            },
          },
          invoices: { where: { status: "ISSUED" }, take: 1 },
        },
      })
    : null;

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Account", href: "/account" },
          { label: "Track order" },
        ]}
      />
      <section className="container-brand max-w-3xl pb-20 pt-4">
        <h1 className="font-heading text-hero text-brand-blue">Track order</h1>
        <p className="mt-3 text-muted">
          Enter an order number linked to your account to see production, shipment, and delivery
          updates.
        </p>

        <form className="mt-8 flex flex-col gap-3 sm:flex-row" method="get">
          <label className="flex-1 text-sm font-semibold text-charcoal">
            Order number
            <input
              name="order"
              defaultValue={orderNumber ?? ""}
              required
              placeholder="e.g. AG-10001"
              className="btn-tap mt-2 w-full rounded-brand-md border border-soft-border bg-white px-4 py-2.5 font-normal"
            />
          </label>
          <button
            type="submit"
            className="btn-tap mt-auto rounded-full bg-brand-gold px-6 py-3 font-semibold text-white hover:bg-brand-gold-dark"
          >
            Track
          </button>
        </form>

        {orderNumber && !order ? (
          <div className="mt-8">
            <Alert title="Order not found" variant="warning">
              No order <strong>{orderNumber}</strong> was found for your signed-in account.
            </Alert>
          </div>
        ) : null}

        {order ? (
          <div className="mt-8 space-y-6 rounded-brand-lg border border-soft-border bg-surface p-6 shadow-brand-sm">
            <div>
              <p className="text-sm uppercase tracking-wider text-muted">Order</p>
              <h2 className="font-heading text-2xl text-brand-blue">{order.orderNumber}</h2>
              <p className="mt-2 text-sm text-muted">
                Status: {order.status.replaceAll("_", " ")} · Production:{" "}
                {order.productionStatus.replaceAll("_", " ")}
              </p>
              <p className="mt-1 font-semibold">
                {formatINR(Number.parseFloat(decimalToString(order.grandTotal) ?? "0"))}
              </p>
            </div>
            {order.statusHistory.length ? (
              <div>
                <h3 className="font-semibold text-charcoal">Status history</h3>
                <ol className="mt-3 space-y-2">
                  {order.statusHistory.map((item) => (
                    <li key={item.id} className="text-sm text-muted">
                      <span className="font-medium text-charcoal">
                        {item.newStatus.replaceAll("_", " ")}
                      </span>{" "}
                      · {item.createdAt.toLocaleString("en-IN")}
                      {item.reason ? ` — ${item.reason}` : ""}
                    </li>
                  ))}
                </ol>
              </div>
            ) : (
              <p className="text-sm text-muted">No customer-visible status updates yet.</p>
            )}
            {order.invoices[0] ? (
              <p className="text-sm">
                <a
                  href={`/api/documents/invoice/${order.invoices[0].id}`}
                  className="font-semibold text-brand-blue hover:underline"
                >
                  Download invoice
                </a>
              </p>
            ) : null}
            {order.shipments[0] ? (
              <div>
                <h3 className="font-semibold text-charcoal">Shipment</h3>
                <p className="mt-2 text-sm text-muted">
                  {order.shipments[0].courierName ?? "Courier"} ·{" "}
                  {order.shipments[0].status.replaceAll("_", " ")}
                  {order.shipments[0].awbNumber
                    ? ` · AWB ${maskAwb(order.shipments[0].awbNumber)}`
                    : ""}
                </p>
                {order.shipments[0].trackingEvents.length ? (
                  <ol className="mt-3 space-y-1 text-sm text-muted">
                    {order.shipments[0].trackingEvents.map((e) => (
                      <li key={e.id}>
                        {e.eventAt.toLocaleString("en-IN")} —{" "}
                        {(e.normalizedStatus ?? e.status).replaceAll("_", " ")}
                      </li>
                    ))}
                  </ol>
                ) : null}
              </div>
            ) : null}
          </div>
        ) : null}

        <div className="mt-8">
          <ButtonLink href="/account/orders" variant="outline">
            View past orders
          </ButtonLink>
        </div>
      </section>
    </div>
  );
}
