import Link from "next/link";
import { requirePermission } from "@/lib/auth/authorize";
import { PERMISSIONS } from "@/lib/auth/types";
import { adminListCategories, adminListProducts } from "@/features/content/queries";

export default async function CatalogueOverviewPage() {
  await requirePermission(PERMISSIONS.CATALOGUE_PRODUCT_VIEW);
  const [products, categories] = await Promise.all([
    adminListProducts({ page: 1, pageSize: 5 }),
    adminListCategories(1, 5),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-3xl text-brand-blue">Catalogue</h1>
        <p className="mt-2 text-muted">
          {products.total} products · {categories.total} categories
        </p>
      </div>
      <div className="flex flex-wrap gap-3">
        <Link
          href="/dashadmin/catalogue/products"
          className="rounded-full bg-brand-blue px-5 py-2 text-sm font-semibold text-white"
        >
          View all products
        </Link>
        <Link
          href="/dashadmin/catalogue/categories"
          className="rounded-full border border-soft-border bg-white px-5 py-2 text-sm font-semibold"
        >
          View categories
        </Link>
        <Link
          href="/dashadmin/catalogue/collections"
          className="rounded-full border border-soft-border bg-white px-5 py-2 text-sm font-semibold"
        >
          Collections
        </Link>
        <Link
          href="/dashadmin/catalogue/occasions"
          className="rounded-full border border-soft-border bg-white px-5 py-2 text-sm font-semibold"
        >
          Occasions
        </Link>
        <Link
          href="/dashadmin/catalogue/recipients"
          className="rounded-full border border-soft-border bg-white px-5 py-2 text-sm font-semibold"
        >
          Recipients
        </Link>
      </div>
    </div>
  );
}
