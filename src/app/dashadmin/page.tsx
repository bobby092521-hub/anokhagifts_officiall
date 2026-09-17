import Link from "next/link";
import { requirePermission } from "@/lib/auth/authorize";
import { PERMISSIONS } from "@/lib/auth/types";
import { getAdminDashboardStats } from "@/lib/admin/stats";

export default async function DashadminOverviewPage() {
  await requirePermission(PERMISSIONS.ADMIN_DASHBOARD_VIEW);
  const stats = await getAdminDashboardStats();

  const tiles = [
    { label: "Active products", value: stats.productsActive, href: "/dashadmin/catalogue/products" },
    { label: "Draft products", value: stats.productsDraft, href: "/dashadmin/catalogue/products" },
    { label: "Categories", value: stats.categories, href: "/dashadmin/catalogue/categories" },
    { label: "Collections", value: stats.collections, href: "/dashadmin/catalogue/collections" },
    { label: "Occasions", value: stats.occasions, href: "/dashadmin/catalogue/occasions" },
    { label: "Recipients", value: stats.recipients, href: "/dashadmin/catalogue/recipients" },
    { label: "Published pages", value: stats.pagesPublished, href: "/dashadmin/content/pages" },
    { label: "Draft pages", value: stats.pagesDraft, href: "/dashadmin/content/pages" },
    { label: "Published blog posts", value: stats.blogPublished, href: "/dashadmin/content/blog" },
    { label: "Draft blog posts", value: stats.blogDraft, href: "/dashadmin/content/blog" },
    { label: "Live banners", value: stats.bannersPublished, href: "/dashadmin/content/banners" },
    { label: "Draft banners", value: stats.bannersDraft, href: "/dashadmin/content/banners" },
    { label: "Active carts", value: stats.cartsActive, href: "/dashadmin/personalization/templates" },
    { label: "Abandoned carts", value: stats.cartsAbandoned, href: "/dashadmin/personalization/templates" },
    { label: "Expired carts", value: stats.cartsExpired, href: "/dashadmin/personalization/templates" },
  ] as const;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-3xl text-brand-blue">Overview</h1>
        <p className="mt-2 max-w-2xl text-muted">
          Catalogue and content counts across the storefront. Use the sidebar to manage products,
          taxonomy, CMS pages, blog, banners, and public settings.
        </p>
      </div>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tiles.map((tile) => (
          <li key={tile.label}>
            <Link
              href={tile.href}
              className="btn-tap block rounded-brand-lg border border-soft-border bg-white p-5 shadow-brand-sm transition hover:border-brand-blue/40 hover:shadow-brand-md"
            >
              <p className="text-3xl font-heading text-brand-blue">{tile.value}</p>
              <p className="mt-2 text-sm font-semibold text-charcoal">{tile.label}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
