import Link from "next/link";
import {
  requirePermission,
  sessionHasPermission,
} from "@/lib/auth/authorize";
import { getSession } from "@/lib/auth/session";
import { PERMISSIONS } from "@/lib/auth/types";
import {
  adminListCategoriesForSelect,
  adminListCollectionsForSelect,
  adminListProducts,
} from "@/features/content/queries";
import { AdminDataTable } from "@/components/admin/AdminDataTable";
import { ButtonLink } from "@/components/ui/Button";
import { decimalToString } from "@/lib/money";

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{
    name?: string;
    code?: string;
    categoryId?: string;
    collectionId?: string;
    page?: string;
  }>;
}) {
  await requirePermission(PERMISSIONS.CATALOGUE_PRODUCT_VIEW);
  const session = await getSession();
  const canCreate = sessionHasPermission(session, PERMISSIONS.CATALOGUE_PRODUCT_CREATE);
  const params = await searchParams;

  const name = params.name?.trim() ?? "";
  const code = params.code?.trim() ?? "";
  const categoryId = params.categoryId?.trim() ?? "";
  const collectionId = params.collectionId?.trim() ?? "";
  const page = Math.max(1, parseInt(params.page ?? "1", 10) || 1);

  const [{ items, total, totalPages, page: currentPage }, categories, collections] =
    await Promise.all([
      adminListProducts({
        page,
        pageSize: 50,
        name: name || undefined,
        code: code || undefined,
        categoryId: categoryId || undefined,
        collectionId: collectionId || undefined,
      }),
      adminListCategoriesForSelect(),
      adminListCollectionsForSelect(),
    ]);

  const hasFilters = Boolean(name || code || categoryId || collectionId);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-3xl text-brand-blue">Products</h1>
          <p className="mt-1 text-sm text-muted">
            {total} product{total === 1 ? "" : "s"}
            {hasFilters ? " matching filters" : ""}
          </p>
        </div>
        {canCreate ? (
          <ButtonLink href="/dashadmin/catalogue/products/new" size="sm">
            New product
          </ButtonLink>
        ) : null}
      </div>

      <form
        method="get"
        className="flex flex-wrap items-end gap-3 rounded-brand-lg border border-soft-border bg-white p-4"
      >
        <label className="block text-sm">
          <span className="font-semibold text-charcoal">Name</span>
          <input
            name="name"
            defaultValue={name}
            placeholder="Product name"
            className="mt-1 block w-48 rounded-brand-sm border border-soft-border px-3 py-2 text-sm"
          />
        </label>
        <label className="block text-sm">
          <span className="font-semibold text-charcoal">Code</span>
          <input
            name="code"
            defaultValue={code}
            placeholder="Public code"
            className="mt-1 block w-36 rounded-brand-sm border border-soft-border px-3 py-2 text-sm"
          />
        </label>
        <label className="block text-sm">
          <span className="font-semibold text-charcoal">Category</span>
          <select
            name="categoryId"
            defaultValue={categoryId}
            className="mt-1 block min-w-44 rounded-brand-sm border border-soft-border px-3 py-2 text-sm"
          >
            <option value="">All categories</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          <span className="font-semibold text-charcoal">Collection</span>
          <select
            name="collectionId"
            defaultValue={collectionId}
            className="mt-1 block min-w-44 rounded-brand-sm border border-soft-border px-3 py-2 text-sm"
          >
            <option value="">All collections</option>
            {collections.map((collection) => (
              <option key={collection.id} value={collection.id}>
                {collection.name}
              </option>
            ))}
          </select>
        </label>
        <button
          type="submit"
          className="rounded-brand-sm bg-brand-blue px-4 py-2 text-sm font-semibold text-white"
        >
          Filter
        </button>
        {hasFilters ? (
          <Link
            href="/dashadmin/catalogue/products"
            className="rounded-brand-sm border border-soft-border px-4 py-2 text-sm font-semibold text-charcoal"
          >
            Clear
          </Link>
        ) : null}
      </form>

      <AdminDataTable
        caption="Store products"
        columns={["Name", "Category", "Code", "Status", "Price", "Published", ""]}
        rows={items.map((p) => [
          <span key={`${p.id}-name`}>
            <span className="font-medium text-charcoal">{p.name}</span>
            <span className="mt-0.5 block text-xs text-muted">{p.slug}</span>
          </span>,
          p.categoryName ?? "—",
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

      {totalPages > 1 ? (
        <nav className="flex flex-wrap items-center gap-2 text-sm">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => {
            const qs = new URLSearchParams();
            if (name) qs.set("name", name);
            if (code) qs.set("code", code);
            if (categoryId) qs.set("categoryId", categoryId);
            if (collectionId) qs.set("collectionId", collectionId);
            qs.set("page", String(n));
            return (
              <Link
                key={n}
                href={`/dashadmin/catalogue/products?${qs.toString()}`}
                className={`rounded-full border px-3 py-1.5 font-semibold ${
                  n === currentPage
                    ? "border-brand-blue bg-brand-blue text-white"
                    : "border-soft-border bg-white text-charcoal"
                }`}
              >
                {n}
              </Link>
            );
          })}
        </nav>
      ) : null}
    </div>
  );
}
