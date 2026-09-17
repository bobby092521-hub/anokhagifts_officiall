import Link from "next/link";
import { requirePermission } from "@/lib/auth/authorize";
import { PERMISSIONS } from "@/lib/auth/types";
import { prisma } from "@/lib/db/prisma";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const metadata = buildPageMetadata({
  title: "Fulfilment orders",
  description: "Orders ready for fulfilment",
  path: "/dashadmin/fulfilment/orders",
  noIndex: true,
});

export default async function FulfilmentOrdersPage() {
  await requirePermission(PERMISSIONS.FULFILMENT_VIEW);
  const orders = await prisma.order.findMany({
    where: {
      status: { in: ["CONFIRMED", "PAID", "IN_PRODUCTION", "PACKED", "SHIPPED"] },
    },
    orderBy: { placedAt: "desc" },
    take: 50,
    select: {
      id: true,
      orderNumber: true,
      status: true,
      productionStatus: true,
      placedAt: true,
    },
  });

  return (
    <div>
      <h1 className="font-heading text-3xl text-brand-blue">Fulfilment orders</h1>
      <table className="mt-6 min-w-full text-sm">
        <thead>
          <tr className="border-b text-left">
            <th className="py-2">Order</th>
            <th>Status</th>
            <th>Production</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o.id} className="border-b">
              <td className="py-2">
                <Link
                  href={`/dashadmin/fulfilment/orders/${o.orderNumber}`}
                  className="font-semibold text-brand-blue hover:underline"
                >
                  {o.orderNumber}
                </Link>
              </td>
              <td>{o.status}</td>
              <td>{o.productionStatus}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
