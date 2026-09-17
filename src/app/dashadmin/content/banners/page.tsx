import { requirePermission, sessionHasPermission } from "@/lib/auth/authorize";
import { PERMISSIONS } from "@/lib/auth/types";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { AdminListPage, editLink } from "@/components/admin/AdminListPage";

export default async function AdminBannersPage() {
  await requirePermission(PERMISSIONS.CONTENT_BANNER_MANAGE);
  const session = await getSession();
  const canCreate = sessionHasPermission(session, PERMISSIONS.CONTENT_BANNER_MANAGE);
  const items = await prisma.banner.findMany({
    orderBy: [{ sortOrder: "asc" }, { updatedAt: "desc" }],
    take: 100,
  });

  return (
    <AdminListPage
      title="Banners"
      newHref="/dashadmin/content/banners/new"
      canCreate={canCreate}
      caption="Homepage and promo banners"
      columns={["Title", "Status", "Sort", "CTA", ""]}
      rows={items.map((b) => [
        b.title,
        b.status,
        b.sortOrder,
        b.ctaLabel ?? "—",
        editLink(`/dashadmin/content/banners/${b.id}/edit`),
      ])}
    />
  );
}
