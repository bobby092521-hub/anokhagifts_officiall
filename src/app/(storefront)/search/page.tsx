import { searchProducts } from "@/features/catalogue/queries";
import { CatalogueListingPage } from "@/components/catalogue/CatalogueListingPage";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { EmptyState } from "@/components/ui/States";
import { buildPageMetadata } from "@/lib/seo";
import { DEFAULT_PAGE_SIZE, parsePage } from "@/lib/pagination";

export const revalidate = 300;

type SearchParams = Promise<{ q?: string; page?: string }>;

function normalizeQuery(raw: string | undefined): string {
  const trimmed = (raw ?? "").trim();
  return trimmed.slice(0, 80);
}

function isValidQuery(q: string): boolean {
  return q.length >= 2;
}

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const q = normalizeQuery(params.q);
  const valid = isValidQuery(q);
  return buildPageMetadata({
    title: valid ? `Search: ${q}` : "Search",
    description: valid
      ? `Search results for “${q}” at Anokha Gift.`
      : "Search personalized gifts and photo frames.",
    path: valid ? `/search?q=${encodeURIComponent(q)}` : "/search",
    noIndex: !valid,
  });
}

export default async function SearchPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const q = normalizeQuery(params.q);
  const page = parsePage(params.page);
  const valid = isValidQuery(q);

  if (!valid) {
    return (
      <div>
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Search" }]} />
        <section className="container-brand pb-20 pt-4">
          <EmptyState
            title={q.length ? "Search term too short" : "Start your search"}
            description="Enter at least 2 characters to search products by name, code, or category."
            actionHref="/shop"
            actionLabel="Browse shop"
          />
        </section>
      </div>
    );
  }

  const products = await searchProducts(q, { page, pageSize: DEFAULT_PAGE_SIZE });

  return (
    <CatalogueListingPage
      title={`Results for “${q}”`}
      description={`${products.total} product${products.total === 1 ? "" : "s"} found`}
      products={products}
      basePath="/search"
      sort="featured"
      extraQuery={{ q }}
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "Search" },
      ]}
      emptyTitle="No matches"
      emptyDescription="Try a different keyword or browse the full shop."
      showSort={false}
    />
  );
}
