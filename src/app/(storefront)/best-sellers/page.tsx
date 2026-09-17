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

const SLUG = "best-sellers";

export const metadata = buildPageMetadata({
  title: "Best sellers",
  description: "Our most loved personalized gifts and photo frames.",
  path: "/best-sellers",
});

type SearchParams = Promise<{ page?: string; sort?: string }>;

export default async function BestSellersPage({ searchParams }: { searchParams: SearchParams }) {
  const collection = await getCollectionBySlug(SLUG);
  if (!collection) notFound();

  const params = await searchParams;
  const page = parsePage(params.page);
  const sort = parseSort(params.sort);
  const products = await getCollectionProducts(SLUG, {
    page,
    pageSize: DEFAULT_PAGE_SIZE,
    sort,
  });

  return (
    <CatalogueListingPage
      title={collection.name}
      description={collection.description ?? "Customer favourites from Anokha Gift."}
      products={products}
      basePath="/best-sellers"
      sort={sort}
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "Best sellers" },
      ]}
    />
  );
}
