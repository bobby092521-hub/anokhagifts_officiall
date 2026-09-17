import { getShopProducts } from "@/features/catalogue/queries";
import { CatalogueListingPage } from "@/components/catalogue/CatalogueListingPage";
import { buildPageMetadata } from "@/lib/seo";
import {
  DEFAULT_PAGE_SIZE,
  parsePage,
  parseSort,
} from "@/lib/pagination";

export const revalidate = 300;

export const metadata = buildPageMetadata({
  title: "Shop all gifts",
  description: "Browse personalized gifts, photo frames, and celebration keepsakes from Anokha Gift.",
  path: "/shop",
});

type SearchParams = Promise<{ page?: string; sort?: string }>;

export default async function ShopPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const page = parsePage(params.page);
  const sort = parseSort(params.sort);
  const products = await getShopProducts({ page, pageSize: DEFAULT_PAGE_SIZE, sort });

  return (
    <CatalogueListingPage
      title="Shop"
      description="Explore our full catalogue of personalized gifts and frames."
      products={products}
      basePath="/shop"
      sort={sort}
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "Shop" },
      ]}
    />
  );
}
