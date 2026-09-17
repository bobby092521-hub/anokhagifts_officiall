import { requirePermission } from "@/lib/auth/authorize";
import { PERMISSIONS } from "@/lib/auth/types";
import { prisma } from "@/lib/db/prisma";
import { buildPageMetadata } from "@/lib/seo";
import { reconcilePaymentAction } from "@/app/actions/admin/payments";

export const dynamic = "force-dynamic";
export const metadata = buildPageMetadata({
  title: "Payment reconciliation",
  description: "Reconcile local payments with Razorpay",
  path: "/dashadmin/payments/reconciliation",
  noIndex: true,
});

export default async function AdminPaymentReconciliationPage() {
  await requirePermission(PERMISSIONS.PAYMENT_RECONCILE);

  const flagged = await prisma.payment.findMany({
    where: {
      OR: [
        { needsReview: true },
        { reconciliationStatus: { in: ["PENDING", "MISMATCH", "NEEDS_REVIEW"] } },
      ],
    },
    orderBy: { updatedAt: "desc" },
    take: 50,
    include: { order: { select: { orderNumber: true } } },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-3xl text-brand-blue">Payment reconciliation</h1>
        <p className="mt-2 text-sm text-muted">
          Explicit, audited reconciliation. No refunds or manual capture in Phase 6.
        </p>
      </div>
      <ul className="space-y-3">
        {flagged.length === 0 ? (
          <li className="text-sm text-muted">No payments currently flagged for review.</li>
        ) : (
          flagged.map((payment) => (
            <li
              key={payment.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-brand-lg border border-soft-border bg-white px-4 py-3 text-sm"
            >
              <div>
                <p className="font-semibold">{payment.publicId}</p>
                <p className="text-muted">
                  {payment.order.orderNumber} · {payment.status} · {payment.reconciliationStatus}
                </p>
              </div>
              <form action={reconcilePaymentAction}>
                <input type="hidden" name="publicId" value={payment.publicId} />
                <button
                  type="submit"
                  className="rounded-brand-sm bg-brand-blue px-3 py-2 text-sm font-semibold text-white"
                >
                  Reconcile
                </button>
              </form>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}
