import { getPersonalizedProducts } from "@/features/catalogue/queries";
import { CatalogueListingPage } from "@/components/catalogue/CatalogueListingPage";
import { buildPageMetadata } from "@/lib/seo";
import {
  DEFAULT_PAGE_SIZE,
  parsePage,
  parseSort,
} from "@/lib/pagination";

export const revalidate = 300;

export const metadata = buildPageMetadata({
  title: "Personalized gifts",
  description: "Create custom photo frames, mugs, and keepsakes made uniquely Anokha.",
  path: "/personalized-gifts",
});

type SearchParams = Promise<{ page?: string; sort?: string }>;

export default async function PersonalizedGiftsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const page = parsePage(params.page);
  const sort = parseSort(params.sort);
  const products = await getPersonalizedProducts({
    page,
    pageSize: DEFAULT_PAGE_SIZE,
    sort,
  });

  return (
    <CatalogueListingPage
      title="Personalized gifts"
      description="Gifts you can customize with photos, names, and messages."
      products={products}
      basePath="/personalized-gifts"
      sort={sort}
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "Personalized gifts" },
      ]}
    />
  );
}
