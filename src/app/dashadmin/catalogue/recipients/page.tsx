import { requirePermission, sessionHasPermission } from "@/lib/auth/authorize";
import { PERMISSIONS } from "@/lib/auth/types";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { AdminListPage, editLink } from "@/components/admin/AdminListPage";

export default async function AdminRecipientsPage() {
  await requirePermission(PERMISSIONS.CATALOGUE_RECIPIENT_MANAGE);
  const session = await getSession();
  const canCreate = sessionHasPermission(session, PERMISSIONS.CATALOGUE_RECIPIENT_MANAGE);
  const items = await prisma.recipient.findMany({ orderBy: { sortOrder: "asc" }, take: 200 });

  return (
    <AdminListPage
      title="Recipients"
      newHref="/dashadmin/catalogue/recipients/new"
      canCreate={canCreate}
      caption="Shop-by-recipient taxonomy"
      columns={["Name", "Slug", "Status", "Sort", ""]}
      rows={items.map((c) => [
        c.name,
        c.slug,
        c.status,
        c.sortOrder,
        editLink(`/dashadmin/catalogue/recipients/${c.id}/edit`),
      ])}
    />
  );
}
