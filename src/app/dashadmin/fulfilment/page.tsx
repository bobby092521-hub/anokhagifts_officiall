import Link from "next/link";
import { requirePermission } from "@/lib/auth/authorize";
import { PERMISSIONS } from "@/lib/auth/types";
import { prisma } from "@/lib/db/prisma";
import { buildPageMetadata } from "@/lib/seo";
import { reconcileShipmentsAction } from "@/app/actions/admin/fulfilment";

export const dynamic = "force-dynamic";
export const metadata = buildPageMetadata({
  title: "Fulfilment",
  description: "Fulfilment overview",
  path: "/dashadmin/fulfilment",
  noIndex: true,
});

export default async function FulfilmentOverviewPage() {
  await requirePermission(PERMISSIONS.FULFILMENT_VIEW);
  const [ready, active, exceptions] = await Promise.all([
    prisma.order.count({
      where: { status: { in: ["CONFIRMED", "PACKED"] }, productionStatus: "COMPLETED" },
    }),
    prisma.shipment.count({
      where: { status: { notIn: ["DELIVERED", "CANCELLED", "RETURNED"] } },
    }),
    prisma.shipment.count({ where: { status: { in: ["EXCEPTION", "FAILED"] } } }),
  ]);

  return (
    <div>
      <h1 className="font-heading text-3xl text-brand-blue">Fulfilment</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg border bg-white p-4">
          <p className="text-sm text-muted">Orders ready to ship</p>
          <p className="text-2xl font-heading text-brand-blue">{ready}</p>
        </div>
        <div className="rounded-lg border bg-white p-4">
          <p className="text-sm text-muted">Active shipments</p>
          <p className="text-2xl font-heading text-brand-blue">{active}</p>
        </div>
        <div className="rounded-lg border bg-white p-4">
          <p className="text-sm text-muted">Exceptions</p>
          <p className="text-2xl font-heading text-brand-blue">{exceptions}</p>
        </div>
      </div>
      <ul className="mt-8 space-y-2 text-sm font-semibold text-brand-blue">
        <li>
          <Link href="/dashadmin/fulfilment/orders">Fulfilment orders →</Link>
        </li>
        <li>
          <Link href="/dashadmin/fulfilment/shipments">Shipments →</Link>
        </li>
        <li>
          <Link href="/dashadmin/fulfilment/pickups">Pickups →</Link>
        </li>
        <li>
          <Link href="/dashadmin/fulfilment/exceptions">Exceptions →</Link>
        </li>
      </ul>
      <form action={reconcileShipmentsAction} className="mt-6">
        <button type="submit" className="rounded border px-4 py-2 text-sm">
          Run shipment reconcile job
        </button>
      </form>
    </div>
  );
}
