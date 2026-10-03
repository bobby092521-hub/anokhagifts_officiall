import Link from "next/link";
import { requirePermission } from "@/lib/auth/authorize";
import { PERMISSIONS } from "@/lib/auth/types";
import { prisma } from "@/lib/db/prisma";
import { decimalToString } from "@/lib/money";
import { formatINR } from "@/lib/utils";
import { buildPageMetadata } from "@/lib/seo";

function paymentModeLabel(method: string | null | undefined): string {
  return method === "COD" ? "Cash on Delivery" : "Prepaid";
}

const PAID_STATUSES = new Set(["CAPTURED", "PARTIALLY_REFUNDED", "REFUNDED"]);

export const dynamic = "force-dynamic";
export const metadata = buildPageMetadata({
  title: "Orders",
  description: "Admin order list",
  path: "/dashadmin/orders",
  noIndex: true,
});

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string }>;
}) {
  await requirePermission(PERMISSIONS.ORDER_VIEW);
  const params = await searchParams;
  const q = params.q?.trim();
  const status = params.status?.trim();

  const orders = await prisma.order.findMany({
    where: {
      status: { not: "DRAFT" },
      ...(status ? { status: status as never } : {}),
      ...(q
        ? {
            OR: [
              { orderNumber: { contains: q } },
              { customerEmailSnapshot: { contains: q } },
              { customerMobileSnapshot: { contains: q } },
            ],
          }
        : {}),
    },
    orderBy: [{ placedAt: "desc" }, { createdAt: "desc" }],
    take: 50,
    include: {
      payments: { orderBy: { createdAt: "desc" } },
      items: {
        select: { id: true, productName: true, quantity: true, unitPrice: true },
      },
    },
  });

  return (
    <div>
      <h1 className="font-heading text-3xl text-brand-blue">Orders</h1>
      <p className="mt-2 text-sm text-muted">Read-only Phase 6 visibility.</p>
      <form className="mt-6 flex flex-wrap gap-2">
        <input
          name="q"
          defaultValue={q}
          placeholder="Order # / email / mobile"
          className="rounded-brand-sm border border-soft-border px-3 py-2 text-sm"
        />
        <input
          name="status"
          defaultValue={status}
          placeholder="Status"
          className="rounded-brand-sm border border-soft-border px-3 py-2 text-sm"
        />
        <button type="submit" className="rounded-brand-sm bg-brand-blue px-4 py-2 text-sm font-semibold text-white">
          Filter
        </button>
      </form>
      <div className="mt-6 overflow-x-auto rounded-brand-lg border border-soft-border bg-white">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-soft-border bg-[#F8FAFC]">
            <tr>
              <th className="px-3 py-2">Order</th>
              <th className="px-3 py-2">Customer</th>
              <th className="px-3 py-2">Status</th>
              <th className="px-3 py-2">Mode</th>
              <th className="px-3 py-2">Payment</th>
              <th className="px-3 py-2">Items</th>
              <th className="px-3 py-2">Product price</th>
              <th className="px-3 py-2">Paid</th>
              <th className="px-3 py-2">Total</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => {
              const payment = order.payments[0];
              const paid = order.payments.reduce((sum, row) => {
                if (!PAID_STATUSES.has(row.status)) return sum;
                return sum + Number(decimalToString(row.amount) ?? 0);
              }, 0);
              return (
                <tr key={order.id} className="border-b border-soft-border">
                  <td className="px-3 py-2">
                    <Link
                      href={`/dashadmin/orders/${order.orderNumber}`}
                      className="font-semibold text-brand-blue hover:underline"
                    >
                      {order.orderNumber}
                    </Link>
                    <p className="text-xs text-muted">
                      {(order.placedAt ?? order.createdAt).toLocaleString("en-IN")}
                    </p>
                  </td>
                  <td className="px-3 py-2">
                    {order.userId ? "Customer" : "Guest"}
                    <br />
                    <span className="text-xs text-muted">
                      {order.customerEmailSnapshot ?? order.customerMobileSnapshot}
                    </span>
                  </td>
                  <td className="px-3 py-2">{order.status}</td>
                  <td className="px-3 py-2">
                    <span
                      className={
                        (order.paymentMethodSnapshot ?? payment?.method) === "COD"
                          ? "inline-flex rounded-full bg-warm-ivory px-2.5 py-1 text-xs font-semibold text-brand-gold-dark"
                          : "inline-flex rounded-full bg-[#E8F0FF] px-2.5 py-1 text-xs font-semibold text-brand-blue"
                      }
                    >
                      {paymentModeLabel(order.paymentMethodSnapshot ?? payment?.method)}
                    </span>
                  </td>
                  <td className="px-3 py-2">
                    {payment ? payment.status : "—"}
                  </td>
                  <td className="px-3 py-2">
                    <ul className="space-y-1">
                      {order.items.map((item) => (
                        <li key={item.id}>
                          {item.productName} × {item.quantity}
                          <span className="mt-0.5 block text-xs text-muted">
                            {formatINR(Number(decimalToString(item.unitPrice) ?? 0))} each
                          </span>
                        </li>
                      ))}
                    </ul>
                  </td>
                  <td className="px-3 py-2 font-medium">
                    {formatINR(
                      Math.max(
                        0,
                        Number(decimalToString(order.subtotal) ?? 0) -
                          Number(decimalToString(order.discountAmount) ?? 0),
                      ),
                    )}
                  </td>
                  <td className="px-3 py-2 font-medium">
                    {formatINR(paid)}
                  </td>
                  <td className="px-3 py-2">
                    {formatINR(Number(decimalToString(order.grandTotal) ?? 0))}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
