import Link from "next/link";
import {
  requirePermission,
  sessionHasPermission,
} from "@/lib/auth/authorize";
import { getSession } from "@/lib/auth/session";
import { PERMISSIONS } from "@/lib/auth/types";
import { adminListProducts } from "@/features/content/queries";
import { AdminDataTable } from "@/components/admin/AdminDataTable";
import { ButtonLink } from "@/components/ui/Button";
import { decimalToString } from "@/lib/money";

export default async function AdminProductsPage() {
  await requirePermission(PERMISSIONS.CATALOGUE_PRODUCT_VIEW);
  const session = await getSession();
  const canCreate = sessionHasPermission(session, PERMISSIONS.CATALOGUE_PRODUCT_CREATE);
  const { items } = await adminListProducts(1, 100);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-heading text-3xl text-brand-blue">Products</h1>
        {canCreate ? (
          <ButtonLink href="/dashadmin/catalogue/products/new" size="sm">
            New product
          </ButtonLink>
        ) : null}
      </div>
      <AdminDataTable
        caption="Store products"
        columns={["Name", "Slug", "Code", "Status", "Price", "Published", ""]}
        rows={items.map((p) => [
          p.name,
          p.slug,
          p.publicCode,
          p.status,
          decimalToString(p.basePrice) ?? "—",
          p.publishedAt ? p.publishedAt.toISOString().slice(0, 10) : "—",
          <Link
            key={p.id}
            href={`/dashadmin/catalogue/products/${p.id}/edit`}
            className="font-semibold text-brand-blue hover:underline"
          >
            Edit
          </Link>,
        ])}
      />
    </div>
  );
}
