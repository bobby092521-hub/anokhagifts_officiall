import { requirePermission } from "@/lib/auth/authorize";
import { PERMISSIONS } from "@/lib/auth/types";
import { prisma } from "@/lib/db/prisma";
import { decimalToString } from "@/lib/money";
import { formatINR } from "@/lib/utils";
import { buildPageMetadata } from "@/lib/seo";
import { initiateRefundAction, reconcileRefundsAction } from "@/app/actions/admin/refunds";

export const dynamic = "force-dynamic";
export const metadata = buildPageMetadata({
  title: "Refunds",
  description: "Refund management",
  path: "/dashadmin/refunds",
  noIndex: true,
});

export default async function RefundsAdminPage() {
  await requirePermission(PERMISSIONS.REFUND_VIEW);
  const refunds = await prisma.refund.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
    include: { order: { select: { orderNumber: true } } },
  });

  return (
    <div>
      <h1 className="font-heading text-3xl text-brand-blue">Refunds</h1>
      <form action={reconcileRefundsAction} className="mt-4">
        <button type="submit" className="rounded border px-4 py-2 text-sm">
          Reconcile pending refunds
        </button>
      </form>
      <table className="mt-6 min-w-full text-sm">
        <thead>
          <tr className="border-b text-left">
            <th className="py-2">Public ID</th>
            <th>Order</th>
            <th>Amount</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {refunds.map((r) => (
            <tr key={r.id} className="border-b">
              <td className="py-2">{r.publicId}</td>
              <td>{r.order.orderNumber}</td>
              <td>{formatINR(Number(decimalToString(r.amount) ?? 0))}</td>
              <td>{r.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <form action={initiateRefundAction} className="mt-8 max-w-md space-y-2 rounded border p-4">
        <h2 className="font-semibold">Initiate full refund</h2>
        <input name="orderId" placeholder="Order cuid" required className="w-full rounded border px-2 py-1 text-sm" />
        <input name="reason" placeholder="Reason" className="w-full rounded border px-2 py-1 text-sm" />
        <input name="idempotencyKey" placeholder="Idempotency key" className="w-full rounded border px-2 py-1 text-sm" />
        <input name="confirm" placeholder="Type yes" required className="w-full rounded border px-2 py-1 text-sm" />
        <button type="submit" className="rounded bg-brand-blue px-4 py-2 text-sm text-white">
          Initiate refund
        </button>
      </form>
    </div>
  );
}
