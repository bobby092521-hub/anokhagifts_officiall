import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { SectionHeading } from "@/components/ui/SectionHeading";
import {
  CataloguePagination,
  ProductGrid,
  SortSelect,
} from "@/components/catalogue/ProductListing";
import type { ProductListResult } from "@/features/catalogue/types";
import type { ProductSort } from "@/lib/pagination";
import type { Crumb } from "@/components/layout/Breadcrumbs";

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
}) {
  return (
    <div>
      <Breadcrumbs items={breadcrumbs} />
      <section className="container-brand pb-20 pt-4">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <SectionHeading align="left" title={title} description={description} />
          {showSort ? (
            <SortSelect basePath={basePath} sort={sort} page={products.page} extraQuery={extraQuery} />
          ) : null}
        </div>
        <div className="mt-10">
          <ProductGrid
            products={products.items}
            emptyTitle={emptyTitle}
            emptyDescription={emptyDescription}
          />
        </div>
        <CataloguePagination
          basePath={basePath}
          page={products.page}
          totalPages={products.totalPages}
          sort={sort}
          extraQuery={extraQuery}
        />
      </section>
    </div>
  );
}
