import { requirePermission, sessionHasPermission } from "@/lib/auth/authorize";
import { PERMISSIONS } from "@/lib/auth/types";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { AdminListPage, editLink } from "@/components/admin/AdminListPage";

export default async function AdminCollectionsPage() {
  await requirePermission(PERMISSIONS.CATALOGUE_COLLECTION_MANAGE);
  const session = await getSession();
  const canCreate = sessionHasPermission(session, PERMISSIONS.CATALOGUE_COLLECTION_MANAGE);
  const items = await prisma.collection.findMany({
    where: { deletedAt: null },
    orderBy: { sortOrder: "asc" },
    take: 200,
  });

  return (
    <AdminListPage
      title="Collections"
      newHref="/dashadmin/catalogue/collections/new"
      canCreate={canCreate}
      caption="Product collections"
      columns={["Name", "Slug", "Status", "Sort", ""]}
      rows={items.map((c) => [
        c.name,
        c.slug,
        c.status,
        c.sortOrder,
        editLink(`/dashadmin/catalogue/collections/${c.id}/edit`),
      ])}
    />
  );
}
