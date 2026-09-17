import { requirePermission, sessionHasPermission } from "@/lib/auth/authorize";
import { PERMISSIONS } from "@/lib/auth/types";
import { getSession } from "@/lib/auth/session";
import { adminListCategories } from "@/features/content/queries";
import { AdminListPage, editLink } from "@/components/admin/AdminListPage";

export default async function AdminCategoriesPage() {
  await requirePermission(PERMISSIONS.CATALOGUE_CATEGORY_MANAGE);
  const session = await getSession();
  const canCreate = sessionHasPermission(session, PERMISSIONS.CATALOGUE_CATEGORY_MANAGE);
  const { items } = await adminListCategories(1, 200);

  return (
    <AdminListPage
      title="Categories"
      newHref="/dashadmin/catalogue/categories/new"
      canCreate={canCreate}
      caption="Product categories"
      columns={["Name", "Slug", "Status", "Sort", ""]}
      rows={items.map((c) => [
        c.name,
        c.slug,
        c.status,
        c.sortOrder,
        editLink(`/dashadmin/catalogue/categories/${c.id}/edit`),
      ])}
    />
  );
}
