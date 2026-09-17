import Link from "next/link";
import { requirePermission } from "@/lib/auth/authorize";
import { PERMISSIONS } from "@/lib/auth/types";
import { prisma } from "@/lib/db/prisma";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const metadata = buildPageMetadata({
  title: "Pickups",
  description: "Scheduled courier pickups",
  path: "/dashadmin/fulfilment/pickups",
  noIndex: true,
});

export default async function PickupsPage() {
  await requirePermission(PERMISSIONS.FULFILMENT_VIEW);
  const shipments = await prisma.shipment.findMany({
    where: {
      OR: [{ status: "PICKUP_SCHEDULED" }, { pickupScheduledAt: { not: null } }],
    },
    orderBy: { pickupScheduledAt: "asc" },
    take: 40,
    include: { order: { select: { orderNumber: true } } },
  });

  return (
    <div>
      <h1 className="font-heading text-3xl text-brand-blue">Scheduled pickups</h1>
      <table className="mt-6 min-w-full text-sm">
        <thead>
          <tr className="border-b text-left">
            <th className="py-2">Shipment</th>
            <th>Order</th>
            <th>Pickup</th>
            <th>Reference</th>
          </tr>
        </thead>
        <tbody>
          {shipments.map((s) => (
            <tr key={s.id} className="border-b">
              <td className="py-2">
                <Link href={`/dashadmin/fulfilment/shipments/${s.publicId}`} className="text-brand-blue">
                  {s.publicId}
                </Link>
              </td>
              <td>{s.order.orderNumber}</td>
              <td>{s.pickupScheduledAt?.toLocaleString("en-IN") ?? "—"}</td>
              <td>{s.pickupReference ?? "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
