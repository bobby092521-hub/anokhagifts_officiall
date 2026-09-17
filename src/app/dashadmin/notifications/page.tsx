import Link from "next/link";
import { requirePermission } from "@/lib/auth/authorize";
import { PERMISSIONS } from "@/lib/auth/types";
import { prisma } from "@/lib/db/prisma";
import { buildPageMetadata } from "@/lib/seo";
import { processNotificationsAction } from "@/app/actions/admin/notifications";

export const dynamic = "force-dynamic";
export const metadata = buildPageMetadata({
  title: "Notifications",
  description: "Notification outbox",
  path: "/dashadmin/notifications",
  noIndex: true,
});

export default async function NotificationsAdminPage() {
  await requirePermission(PERMISSIONS.NOTIFICATION_VIEW);
  const rows = await prisma.notificationOutbox.findMany({
    orderBy: { createdAt: "desc" },
    take: 60,
    include: { order: { select: { orderNumber: true } } },
  });

  return (
    <div>
      <h1 className="font-heading text-3xl text-brand-blue">Notification outbox</h1>
      <form action={processNotificationsAction} className="mt-4">
        <button type="submit" className="rounded border px-4 py-2 text-sm">
          Process pending batch
        </button>
      </form>
      <table className="mt-6 min-w-full text-sm">
        <thead>
          <tr className="border-b text-left">
            <th className="py-2">ID</th>
            <th>Template</th>
            <th>Order</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className="border-b">
              <td className="py-2">
                <Link href={`/dashadmin/notifications/${r.publicId}`} className="text-brand-blue">
                  {r.publicId}
                </Link>
              </td>
              <td>{r.templateCode}</td>
              <td>{r.order?.orderNumber ?? "—"}</td>
              <td>{r.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
