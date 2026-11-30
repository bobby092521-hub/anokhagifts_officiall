"use client";

import Link from "next/link";
import type { ProductSort } from "@/lib/pagination";
import { PRODUCT_SORT_OPTIONS } from "@/lib/pagination";
import { ProductCard } from "@/components/catalogue/ProductCard";
import type { ProductCardData } from "@/features/catalogue/types";
import { EmptyState } from "@/components/ui/States";

function buildHref(
  basePath: string,
  page: number,
  sort: ProductSort,
  extra: Record<string, string> = {},
) {
  const params = new URLSearchParams({ ...extra, sort, page: String(page) });
  return `${basePath}?${params.toString()}`;
}

function hasValidProductImage(product: ProductCardData) {
  const url = product.imageUrl?.trim() ?? "";
  if (!url) return false;
  if (url.includes("/placeholders/")) return false;
  if (url.endsWith(".svg")) return false;
  return true;
}

export function ProductGrid({
  products,
  emptyTitle = "No products found",
  emptyDescription = "Try another filter or browse the full shop.",
}: {
  products: ProductCardData[];
  emptyTitle?: string;
  emptyDescription?: string;
}) {
  const visible = products.filter(hasValidProductImage);
  if (!visible.length) {
    return <EmptyState title={emptyTitle} description={emptyDescription} actionHref="/shop" actionLabel="Browse shop" />;
  }
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
      {visible.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}

export function SortSelect({
  basePath,
  sort,
  extraQuery = {},
}: {
  basePath: string;
  sort: ProductSort;
  page?: number;
  extraQuery?: Record<string, string>;
}) {
  return (
    <label className="flex items-center gap-2 text-sm text-muted">
      <span className="font-medium text-charcoal">Sort</span>
      <select
        className="btn-tap rounded-full border border-soft-border bg-white px-3 py-2 text-charcoal"
        defaultValue={sort}
        aria-label="Sort products"
        onChange={(event) => {
          const next = event.currentTarget.value as ProductSort;
          window.location.href = buildHref(basePath, 1, next, extraQuery);
        }}
      >
        {PRODUCT_SORT_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function CataloguePagination({
  basePath,
  page,
  totalPages,
  sort,
  extraQuery = {},
}: {
  basePath: string;
  page: number;
  totalPages: number;
  sort: ProductSort;
  extraQuery?: Record<string, string>;
}) {
  if (totalPages <= 1) return null;
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).slice(
    Math.max(0, page - 3),
    Math.min(totalPages, page + 2),
  );
  return (
    <nav aria-label="Pagination" className="mt-10 flex flex-wrap items-center justify-center gap-2">
      {page > 1 ? (
        <Link
          href={buildHref(basePath, page - 1, sort, extraQuery)}
          className="btn-tap rounded-full border border-soft-border bg-white px-4 py-2 text-sm font-semibold"
        >
          Previous
        </Link>
      ) : null}
      {pages.map((n) => (
        <Link
          key={n}
          href={buildHref(basePath, n, sort, extraQuery)}
          aria-current={n === page ? "page" : undefined}
          className={`btn-tap inline-flex min-w-11 items-center justify-center rounded-full border px-3 py-2 text-sm font-semibold ${
            n === page
              ? "border-brand-blue bg-brand-blue text-white"
              : "border-soft-border bg-white"
          }`}
        >
          {n}
        </Link>
      ))}
      {page < totalPages ? (
        <Link
          href={buildHref(basePath, page + 1, sort, extraQuery)}
          className="btn-tap rounded-full border border-soft-border bg-white px-4 py-2 text-sm font-semibold"
        >
          Next
        </Link>
      ) : null}
    </nav>
  );
}
