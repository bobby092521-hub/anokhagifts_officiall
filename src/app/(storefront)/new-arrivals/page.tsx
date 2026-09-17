import { notFound } from "next/navigation";
import { getCollectionBySlug, getCollectionProducts } from "@/features/catalogue/queries";
import { CatalogueListingPage } from "@/components/catalogue/CatalogueListingPage";
import { buildPageMetadata } from "@/lib/seo";
import {
  DEFAULT_PAGE_SIZE,
  parsePage,
  parseSort,
} from "@/lib/pagination";

export const revalidate = 300;

const SLUG = "new-arrivals";

export const metadata = buildPageMetadata({
  title: "New arrivals",
  description: "Fresh personalized gifts and frames newly added to Anokha Gift.",
  path: "/new-arrivals",
});

type SearchParams = Promise<{ page?: string; sort?: string }>;

export default async function NewArrivalsPage({ searchParams }: { searchParams: SearchParams }) {
  const collection = await getCollectionBySlug(SLUG);
  if (!collection) notFound();

  const params = await searchParams;
  const page = parsePage(params.page);
  const sort = parseSort(params.sort);
  const products = await getCollectionProducts(SLUG, {
    page,
    pageSize: DEFAULT_PAGE_SIZE,
    sort: sort === "featured" ? "newest" : sort,
  });

  return (
    <CatalogueListingPage
      title={collection.name}
      description={collection.description ?? "The latest additions to our catalogue."}
      products={products}
      basePath="/new-arrivals"
      sort={sort}
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "New arrivals" },
      ]}
    />
  );
}
