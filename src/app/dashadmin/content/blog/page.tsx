import { requirePermission, sessionHasPermission } from "@/lib/auth/authorize";
import { PERMISSIONS } from "@/lib/auth/types";
import { getSession } from "@/lib/auth/session";
import { adminListBlogPosts } from "@/features/content/queries";
import { AdminListPage, editLink } from "@/components/admin/AdminListPage";

export default async function AdminBlogPage() {
  await requirePermission(PERMISSIONS.CONTENT_BLOG_MANAGE);
  const session = await getSession();
  const canCreate = sessionHasPermission(session, PERMISSIONS.CONTENT_BLOG_MANAGE);
  const { items } = await adminListBlogPosts(1, 100);

  return (
    <AdminListPage
      title="Blog"
      newHref="/dashadmin/content/blog/new"
      canCreate={canCreate}
      caption="Blog posts"
      columns={["Title", "Slug", "Status", "Published", ""]}
      rows={items.map((p) => [
        p.title,
        p.slug,
        p.status,
        p.publishedAt ? p.publishedAt.toISOString().slice(0, 10) : "—",
        editLink(`/dashadmin/content/blog/${p.id}/edit`),
      ])}
    />
  );
}
