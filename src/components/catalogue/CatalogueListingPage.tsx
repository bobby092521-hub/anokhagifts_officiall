import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { SectionHeading } from "@/components/ui/SectionHeading";
import {
  // CataloguePagination,
  ProductGrid,
  SortSelect,
} from "@/components/catalogue/ProductListing";
import {
  CatalogueFilterBar,
  type ListingFilterOption,
  type ListingFilterValues,
  listingFilterQuery,
} from "@/components/catalogue/CatalogueFilterBar";
import type { ProductListResult } from "@/features/catalogue/types";
import type { ProductSort } from "@/lib/pagination";
import type { Crumb } from "@/components/layout/Breadcrumbs";
import Link from "next/link";

export function CatalogueListingPage({
  title,
  description,
  products,
  basePath,
  sort,
  breadcrumbs,
  extraQuery = {},
  emptyTitle,
  emptyDescription,
  showSort = true,
  filterOptions,
  filterValues,
  subcategories,
}: {
  title: string;
  description?: string;
  products: ProductListResult;
  basePath: string;
  sort: ProductSort;
  breadcrumbs: Crumb[];
  extraQuery?: Record<string, string>;
  emptyTitle?: string;
  emptyDescription?: string;
  showSort?: boolean;
  filterOptions?: {
    categories: ListingFilterOption[];
    collections: ListingFilterOption[];
  };
  filterValues?: ListingFilterValues;
  subcategories?: Array<{ label: string; href: string }>;
}) {
  const mergedQuery = {
    ...extraQuery,
    ...(filterValues ? listingFilterQuery(filterValues) : {}),
  };

  return (
    <div>
      <Breadcrumbs items={breadcrumbs} />
      <section className="container-brand pb-20 pt-4">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <SectionHeading align="left" title={title} description={description} />
          {showSort ? (
            <SortSelect
              basePath={basePath}
              sort={sort}
              page={products.page}
              extraQuery={mergedQuery}
            />
          ) : null}
        </div>
        {subcategories && subcategories.length > 0 ? (
          <div className="mt-6 flex flex-wrap gap-2">
            {subcategories.map((sub) => (
              <Link
                key={sub.href}
                href={sub.href}
                className="rounded-full border border-brand-navy/15 bg-white px-4 py-2 text-sm font-medium text-brand-navy transition hover:border-brand-blue hover:text-brand-blue"
              >
                {sub.label}
              </Link>
            ))}
          </div>
        ) : null}
        {filterOptions && filterValues ? (
          <CatalogueFilterBar
            basePath={basePath}
            sort={sort}
            categories={filterOptions.categories}
            collections={filterOptions.collections}
            values={filterValues}
          />
        ) : null}
        <div className="mt-10">
          <ProductGrid
            products={products.items}
            emptyTitle={emptyTitle}
            emptyDescription={emptyDescription}
          />
        </div>
        {/* Pagination hidden on storefront list pages
        <CataloguePagination
          basePath={basePath}
          page={products.page}
          totalPages={products.totalPages}
          sort={sort}
          extraQuery={mergedQuery}
        />
        */}
      </section>
    </div>
  );
}
