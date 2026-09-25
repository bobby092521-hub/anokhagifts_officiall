import Link from "next/link";
import { notFound } from "next/navigation";
import { requirePermission } from "@/lib/auth/authorize";
import { PERMISSIONS } from "@/lib/auth/types";
import { prisma } from "@/lib/db/prisma";
import { evaluateShipmentEligibility } from "@/lib/shipping/shipments";
import { buildPageMetadata } from "@/lib/seo";
import {
  createShipmentAction,
  generateInvoiceAction,
  requestOrderCancellationAction,
} from "@/app/actions/admin/fulfilment";
import { getOrderCustomerPhotos } from "@/lib/personalization/order-photos";
import { AdminOrderCustomerPhotos } from "@/components/admin/AdminOrderCustomerPhotos";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return buildPageMetadata({
    title: `Fulfilment ${id}`,
    description: "Fulfilment order detail",
    path: `/dashadmin/fulfilment/orders/${id}`,
    noIndex: true,
  });
}

export default async function FulfilmentOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requirePermission(PERMISSIONS.FULFILMENT_VIEW);
  const { id } = await params;
  const order = await prisma.order.findFirst({
    where: { orderNumber: id },
    include: {
      items: true,
      shipments: true,
      invoices: { where: { status: "ISSUED" }, take: 1 },
      user: {
        select: {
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
  const eligibility = await evaluateShipmentEligibility(order.id);
  const customerPhotos = await getOrderCustomerPhotos(order.items);

  return (
    <div>
      <Link href="/dashadmin/fulfilment/orders" className="text-sm text-brand-blue hover:underline">
        ← Orders
      </Link>
      <h1 className="mt-4 font-heading text-3xl text-brand-blue">{order.orderNumber}</h1>
      <p className="text-sm text-muted">
        {order.status} · Production {order.productionStatus}
      </p>
      <p className="mt-2 text-sm text-charcoal">
        Customer:{" "}
        {order.user
          ? `${order.user.firstName} ${order.user.lastName} (${order.user.publicCustomerCode})`
          : order.customerNameSnapshot || "Guest"}{" "}
        · {order.user?.email ?? order.customerEmailSnapshot ?? "—"} ·{" "}
        {order.user?.mobile ?? order.customerMobileSnapshot ?? "—"}
      </p>
      <ul className="mt-4 text-sm">
        {order.items.map((i) => (
          <li key={i.id}>
            {i.productName} ×{i.quantity} ({i.productionStatus})
          </li>
        ))}
      </ul>

      <section className="mt-6">
        <h2 className="font-semibold">Customer photos for frames</h2>
        <p className="mt-1 text-sm text-muted">
          Download customer images to use on their selected frames.
        </p>
        <div className="mt-3">
          <AdminOrderCustomerPhotos photos={customerPhotos} />
        </div>
      </section>

      <p className="mt-4 text-sm">
        Shipment eligible: {eligibility.eligible ? "Yes" : "No"}
        {!eligibility.eligible ? ` — ${eligibility.reasons.join("; ")}` : ""}
      </p>

      <form action={createShipmentAction} className="mt-6 max-w-lg space-y-2 rounded border p-4">
        <input type="hidden" name="orderId" value={order.id} />
        <label className="block text-sm">
          Reason
          <input name="reason" required className="mt-1 w-full rounded border px-2 py-1" />
        </label>
        <label className="block text-sm">
          Type <strong>yes</strong> to confirm provider write
          <input name="confirm" required className="mt-1 w-full rounded border px-2 py-1" />
        </label>
        <button type="submit" className="rounded bg-brand-blue px-4 py-2 text-sm text-white">
          Create shipment
        </button>
      </form>

      <form action={generateInvoiceAction} className="mt-4">
        <input type="hidden" name="orderId" value={order.id} />
        <button type="submit" className="rounded border px-4 py-2 text-sm">
          Generate tax invoice
        </button>
      </form>

      {order.invoices[0] ? (
        <p className="mt-2 text-sm">
          Invoice: {order.invoices[0].invoiceNumber}{" "}
          <Link href={`/api/documents/invoice/${order.invoices[0].id}`} className="text-brand-blue">
            Download
          </Link>
        </p>
      ) : null}

      <form
        action={requestOrderCancellationAction}
        className="mt-8 max-w-lg space-y-2 rounded border border-red-200 p-4"
      >
        <input type="hidden" name="orderId" value={order.id} />
        <label className="block text-sm">
          Cancellation reason
          <input name="reason" required className="mt-1 w-full rounded border px-2 py-1" />
        </label>
        <button type="submit" className="rounded bg-red-600 px-4 py-2 text-sm text-white">
          Request cancellation
        </button>
      </form>

      {order.shipments.length ? (
        <div className="mt-8">
          <h2 className="font-semibold">Shipments</h2>
          <ul className="mt-2 text-sm">
            {order.shipments.map((s) => (
              <li key={s.id}>
                <Link
                  href={`/dashadmin/fulfilment/shipments/${s.publicId}`}
                  className="text-brand-blue"
                >
                  {s.publicId}
                </Link>{" "}
                · {s.status}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
