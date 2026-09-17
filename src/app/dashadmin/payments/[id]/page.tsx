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

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return buildPageMetadata({
    title: `Payment ${id}`,
    description: "Admin payment detail",
    path: `/dashadmin/payments/${id}`,
    noIndex: true,
  });
}

export default async function AdminPaymentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requirePermission(PERMISSIONS.PAYMENT_VIEW);
  const { id } = await params;
  const payment = await prisma.payment.findFirst({
    where: { OR: [{ publicId: id }, { id }] },
    include: { order: true },
  });
  if (!payment) notFound();

  const session = await getSession();
  await auditCheckoutEvent({
    actorId: session?.userId,
    entityType: "Payment",
    entityId: payment.id,
    event: "admin_payment_viewed",
    metadata: { publicId: payment.publicId },
  });

  return (
    <div className="space-y-4">
      <Link href="/dashadmin/payments" className="text-sm font-semibold text-brand-blue">
        ← Payments
      </Link>
      <h1 className="font-heading text-3xl text-brand-blue">{payment.publicId}</h1>
      <dl className="grid max-w-xl gap-2 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-muted">Order</dt>
          <dd>
            <Link
              href={`/dashadmin/orders/${payment.order.orderNumber}`}
              className="text-brand-blue hover:underline"
            >
              {payment.order.orderNumber}
            </Link>
          </dd>
        </div>
        <div>
          <dt className="text-muted">Method / status</dt>
          <dd>
            {payment.method} / {payment.status}
          </dd>
        </div>
        <div>
          <dt className="text-muted">Amount</dt>
          <dd>
            {formatINR(Number(decimalToString(payment.amount) ?? 0))} {payment.currency}
          </dd>
        </div>
        <div>
          <dt className="text-muted">Provider order</dt>
          <dd>{payment.providerOrderId ?? "—"}</dd>
        </div>
        <div>
          <dt className="text-muted">Provider payment</dt>
          <dd>{payment.providerPaymentId ?? "—"}</dd>
        </div>
        <div>
          <dt className="text-muted">Reconciliation</dt>
          <dd>
            {payment.reconciliationStatus}
            {payment.needsReview ? " (needs review)" : ""}
          </dd>
        </div>
        <div>
          <dt className="text-muted">Failure</dt>
          <dd>
            {payment.failureCode ?? "—"} {payment.failureMessage ?? ""}
          </dd>
        </div>
      </dl>
    </div>
  );
}
