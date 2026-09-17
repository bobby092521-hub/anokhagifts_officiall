import Link from "next/link";
import { requirePermission } from "@/lib/auth/authorize";
import { PERMISSIONS } from "@/lib/auth/types";
import { prisma } from "@/lib/db/prisma";
import { decimalToString } from "@/lib/money";
import { formatINR } from "@/lib/utils";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const metadata = buildPageMetadata({
  title: "Payments",
  description: "Admin payments",
  path: "/dashadmin/payments",
  noIndex: true,
});

export default async function AdminPaymentsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string }>;
}) {
  await requirePermission(PERMISSIONS.PAYMENT_VIEW);
  const params = await searchParams;
  const q = params.q?.trim();
  const status = params.status?.trim();

  const payments = await prisma.payment.findMany({
    where: {
      ...(status ? { status: status as never } : {}),
      ...(q
        ? {
            OR: [
              { publicId: { contains: q } },
              { providerOrderId: { contains: q } },
              { providerPaymentId: { contains: q } },
              { order: { orderNumber: { contains: q } } },
            ],
          }
        : {}),
    },
    orderBy: { createdAt: "desc" },
    take: 50,
    include: { order: { select: { orderNumber: true } } },
  });

  return (
    <div>
      <h1 className="font-heading text-3xl text-brand-blue">Payments</h1>
      <p className="mt-2 text-sm text-muted">Read-only. No capture or refund actions in Phase 6.</p>
      <form className="mt-6 flex flex-wrap gap-2">
        <input
          name="q"
          defaultValue={q}
          placeholder="Payment / provider / order #"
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
              <th className="px-3 py-2">Payment</th>
              <th className="px-3 py-2">Order</th>
              <th className="px-3 py-2">Provider</th>
              <th className="px-3 py-2">Status</th>
              <th className="px-3 py-2">Amount</th>
              <th className="px-3 py-2">Reconcile</th>
            </tr>
          </thead>
          <tbody>
            {payments.map((payment) => (
              <tr key={payment.id} className="border-b border-soft-border">
                <td className="px-3 py-2">
                  <Link
                    href={`/dashadmin/payments/${payment.publicId}`}
                    className="font-semibold text-brand-blue hover:underline"
                  >
                    {payment.publicId}
                  </Link>
                </td>
                <td className="px-3 py-2">{payment.order.orderNumber}</td>
                <td className="px-3 py-2">
                  {payment.provider}
                  <br />
                  <span className="text-xs text-muted">{payment.providerOrderId ?? "—"}</span>
                </td>
                <td className="px-3 py-2">
                  {payment.method} / {payment.status}
                </td>
                <td className="px-3 py-2">
                  {formatINR(Number(decimalToString(payment.amount) ?? 0))} {payment.currency}
                </td>
                <td className="px-3 py-2">{payment.reconciliationStatus}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
