import Link from "next/link";
import { BRAND } from "@/lib/brand";
import { logoutAction } from "@/app/actions/auth";
import { sessionHasPermission } from "@/lib/auth/rbac";
import type { AuthSession } from "@/lib/auth/types";
import { PERMISSIONS } from "@/lib/auth/types";
import { Button } from "@/components/ui/Button";

type NavItem = {
  href: string;
  label: string;
  permission?: string;
};

const NAV: NavItem[] = [
  { href: "/dashadmin", label: "Overview", permission: PERMISSIONS.ADMIN_DASHBOARD_VIEW },
  { href: "/dashadmin/catalogue", label: "Catalogue", permission: PERMISSIONS.CATALOGUE_PRODUCT_VIEW },
  { href: "/dashadmin/catalogue/products", label: "Products", permission: PERMISSIONS.CATALOGUE_PRODUCT_VIEW },
  { href: "/dashadmin/catalogue/categories", label: "Categories", permission: PERMISSIONS.CATALOGUE_CATEGORY_MANAGE },
  { href: "/dashadmin/catalogue/collections", label: "Collections", permission: PERMISSIONS.CATALOGUE_COLLECTION_MANAGE },
  { href: "/dashadmin/catalogue/occasions", label: "Occasions", permission: PERMISSIONS.CATALOGUE_OCCASION_MANAGE },
  { href: "/dashadmin/catalogue/recipients", label: "Recipients", permission: PERMISSIONS.CATALOGUE_RECIPIENT_MANAGE },
  {
    href: "/dashadmin/personalization/templates",
    label: "Personalization",
    permission: PERMISSIONS.PERSONALIZATION_TEMPLATE_VIEW,
  },
  { href: "/dashadmin/content", label: "Content", permission: PERMISSIONS.CONTENT_PAGE_MANAGE },
  { href: "/dashadmin/content/banners", label: "Banners", permission: PERMISSIONS.CONTENT_BANNER_MANAGE },
  { href: "/dashadmin/content/pages", label: "Pages", permission: PERMISSIONS.CONTENT_PAGE_MANAGE },
  { href: "/dashadmin/content/blog", label: "Blog", permission: PERMISSIONS.CONTENT_BLOG_MANAGE },
  { href: "/dashadmin/settings", label: "Settings", permission: PERMISSIONS.SETTINGS_PUBLIC_MANAGE },
  { href: "/dashadmin/orders", label: "Orders", permission: PERMISSIONS.ORDER_VIEW },
  { href: "/dashadmin/production", label: "Production", permission: PERMISSIONS.PRODUCTION_VIEW },
  { href: "/dashadmin/fulfilment", label: "Fulfilment", permission: PERMISSIONS.FULFILMENT_VIEW },
  { href: "/dashadmin/refunds", label: "Refunds", permission: PERMISSIONS.REFUND_VIEW },
  { href: "/dashadmin/notifications", label: "Notifications", permission: PERMISSIONS.NOTIFICATION_VIEW },
  { href: "/dashadmin/payments", label: "Payments", permission: PERMISSIONS.PAYMENT_VIEW },
  {
    href: "/dashadmin/payments/reconciliation",
    label: "Reconciliation",
    permission: PERMISSIONS.PAYMENT_RECONCILE,
  },
  { href: "/dashadmin/audit", label: "Audit log", permission: PERMISSIONS.AUDIT_VIEW },
];

export function AdminShell({
  children,
  session,
}: {
  children: React.ReactNode;
  session: AuthSession;
}) {
  const visibleNav = NAV.filter(
    (item) => !item.permission || sessionHasPermission(session, item.permission),
  );

  return (
    <div className="min-h-screen bg-[#F4F6FA] text-charcoal">
      <div className="mx-auto flex min-h-screen max-w-[1400px]">
        <aside className="hidden w-64 shrink-0 border-r border-soft-border bg-white p-4 md:block">
          <p className="font-heading text-2xl text-brand-blue">{BRAND.name}</p>
          <p className="mt-1 text-xs uppercase tracking-wider text-muted">
            Dashadmin
          </p>
          <nav aria-label="Admin" className="mt-6 space-y-1">
            {visibleNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="btn-tap block rounded-brand-sm px-3 py-2 text-sm font-medium hover:bg-warm-ivory-deep hover:text-brand-blue"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="mt-8 space-y-3 border-t border-soft-border pt-4">
            <p className="text-sm text-muted">
              Signed in as{" "}
              <span className="font-semibold text-charcoal">{session.name}</span>
            </p>
            <form action={logoutAction}>
              <input type="hidden" name="next" value="/dashadmin/login" />
              <Button type="submit" variant="outline" className="w-full">
                Sign out
              </Button>
            </form>
            <Link
              href="/"
              className="btn-tap inline-flex text-sm font-semibold text-brand-blue"
            >
              ← Storefront
            </Link>
          </div>
        </aside>
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex items-center justify-between gap-3 border-b border-soft-border bg-white px-4 py-3 md:px-6">
            <p className="font-semibold text-brand-blue">Dashadmin</p>
            <div className="flex items-center gap-3">
              <p className="hidden text-sm text-muted sm:block">{session.email}</p>
              <form action={logoutAction} className="md:hidden">
                <input type="hidden" name="next" value="/dashadmin/login" />
                <Button type="submit" variant="outline" size="sm">
                  Sign out
                </Button>
              </form>
            </div>
          </header>
          <main className="flex-1 p-4 md:p-6">{children}</main>
        </div>
      </div>
    </div>
  );
}
