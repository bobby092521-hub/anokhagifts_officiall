import Link from "next/link";
import { notFound } from "next/navigation";
import { requirePermission } from "@/lib/auth/authorize";
import { PERMISSIONS } from "@/lib/auth/types";
import { prisma } from "@/lib/db/prisma";
import { buildPageMetadata } from "@/lib/seo";
import { retryNotificationAction } from "@/app/actions/admin/notifications";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return buildPageMetadata({
    title: `Notification ${id}`,
    description: "Notification detail",
    path: `/dashadmin/notifications/${id}`,
    noIndex: true,
  });
}

export default async function NotificationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requirePermission(PERMISSIONS.NOTIFICATION_VIEW);
  const { id } = await params;
  const row = await prisma.notificationOutbox.findUnique({
    where: { publicId: id },
    include: { order: { select: { orderNumber: true } } },
  });
  if (!row) notFound();

  return (
    <div>
      <Link href="/dashadmin/notifications" className="text-sm text-brand-blue hover:underline">
        ← Outbox
      </Link>
      <h1 className="mt-4 font-heading text-3xl text-brand-blue">{row.publicId}</h1>
      <p className="text-sm text-muted">
        {row.templateCode} · {row.status} · {row.channel}
      </p>
      <pre className="mt-4 overflow-x-auto rounded border bg-white p-4 text-xs">
        {JSON.stringify(row.payload, null, 2)}
      </pre>
      {row.lastError ? <p className="mt-2 text-sm text-red-600">{row.lastError}</p> : null}
      <form action={retryNotificationAction} className="mt-6">
        <input type="hidden" name="outboxId" value={row.id} />
        <input type="hidden" name="publicId" value={row.publicId} />
        <button type="submit" className="rounded bg-brand-blue px-4 py-2 text-sm text-white">
          Retry send
        </button>
      </form>
    </div>
  );
}
