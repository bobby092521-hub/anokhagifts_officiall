import { requirePermission, sessionHasPermission } from "@/lib/auth/authorize";
import { PERMISSIONS } from "@/lib/auth/types";
import { getSession } from "@/lib/auth/session";
import { adminListPages } from "@/features/content/queries";
import { AdminListPage, editLink } from "@/components/admin/AdminListPage";

export default async function AdminPagesPage() {
  await requirePermission(PERMISSIONS.CONTENT_PAGE_MANAGE);
  const session = await getSession();
  const canCreate = sessionHasPermission(session, PERMISSIONS.CONTENT_PAGE_MANAGE);
  const { items } = await adminListPages(1, 100);

  return (
    <AdminListPage
      title="Pages"
      newHref="/dashadmin/content/pages/new"
      canCreate={canCreate}
      caption="CMS pages"
      columns={["Title", "Slug", "Status", "Published", ""]}
      rows={items.map((p) => [
        p.title,
        p.slug,
        p.status,
        p.publishedAt ? p.publishedAt.toISOString().slice(0, 10) : "—",
        editLink(`/dashadmin/content/pages/${p.id}/edit`),
      ])}
    />
  );
}
