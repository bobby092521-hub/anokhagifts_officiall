import { requirePermission } from "@/lib/auth/authorize";
import { PERMISSIONS } from "@/lib/auth/types";
import { AdminDataTable } from "@/components/admin/AdminDataTable";
import { prisma } from "@/lib/db/prisma";

export default async function AdminAuditPage() {
  await requirePermission(PERMISSIONS.AUDIT_VIEW);

  const rows = await prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    include: {
      actor: { select: { firstName: true, lastName: true, email: true } },
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-3xl text-brand-blue">Audit log</h1>
        <p className="mt-2 text-sm text-muted">Read-only view of the latest administrative actions.</p>
      </div>
      <AdminDataTable
        caption="Recent audit events"
        columns={["When", "Actor", "Action", "Entity", "Entity ID"]}
        rows={rows.map((r) => [
          r.createdAt.toISOString().replace("T", " ").slice(0, 19),
          r.actor
            ? `${r.actor.firstName} ${r.actor.lastName}`.trim() || r.actor.email
            : "System",
          r.action,
          r.entityType,
          r.entityId ?? "—",
        ])}
      />
    </div>
  );
}
