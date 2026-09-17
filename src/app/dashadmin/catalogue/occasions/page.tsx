import { requirePermission, sessionHasPermission } from "@/lib/auth/authorize";
import { PERMISSIONS } from "@/lib/auth/types";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { AdminListPage, editLink } from "@/components/admin/AdminListPage";

export default async function AdminOccasionsPage() {
  await requirePermission(PERMISSIONS.CATALOGUE_OCCASION_MANAGE);
  const session = await getSession();
  const canCreate = sessionHasPermission(session, PERMISSIONS.CATALOGUE_OCCASION_MANAGE);
  const items = await prisma.occasion.findMany({ orderBy: { sortOrder: "asc" }, take: 200 });

  return (
    <AdminListPage
      title="Occasions"
      newHref="/dashadmin/catalogue/occasions/new"
      canCreate={canCreate}
      caption="Shop-by-occasion taxonomy"
      columns={["Name", "Slug", "Status", "Sort", ""]}
      rows={items.map((c) => [
        c.name,
        c.slug,
        c.status,
        c.sortOrder,
        editLink(`/dashadmin/catalogue/occasions/${c.id}/edit`),
      ])}
    />
  );
}
