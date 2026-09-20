import { notFound } from "next/navigation";
import {
  getListingFilterOptions,
  getOccasionBySlug,
  getOccasionProducts,
} from "@/features/catalogue/queries";
import { CatalogueListingPage } from "@/components/catalogue/CatalogueListingPage";
import { buildPageMetadata } from "@/lib/seo";
import {
  DEFAULT_PAGE_SIZE,
  parsePage,
  parseSort,
} from "@/lib/pagination";

export const revalidate = 300;

type Params = Promise<{ slug: string }>;
type SearchParams = Promise<{
  page?: string;
  sort?: string;
  category?: string;
  collection?: string;
  personalizable?: string;
}>;

export async function generateMetadata({ params }: { params: Params }) {
  const { slug } = await params;
  const occasion = await getOccasionBySlug(slug);
  if (!occasion) {
    return buildPageMetadata({
      title: "Occasion not found",
      description: "This occasion could not be found.",
      path: `/occasions/${slug}`,
      noIndex: true,
    });
  }
  return buildPageMetadata({
    title: occasion.name,
    description:
      occasion.description ?? `Personalized gifts for ${occasion.name}.`,
    path: `/occasions/${occasion.slug}`,
    image: occasion.imageUrl ?? undefined,
  });
}

export default async function OccasionDetailPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const { slug } = await params;
  const occasion = await getOccasionBySlug(slug);
  if (!occasion) notFound();

  const query = await searchParams;
  const page = parsePage(query.page);
  const sort = parseSort(query.sort);
  const category = query.category?.trim() || undefined;
  const collection = query.collection?.trim() || undefined;
  const personalizable = query.personalizable === "1";

  const [products, filterOptions] = await Promise.all([
    getOccasionProducts(slug, {
      page,
      pageSize: DEFAULT_PAGE_SIZE,
      sort,
      categorySlug: category,
      collectionSlug: collection,
      personalizable: personalizable || undefined,
    }),
    getListingFilterOptions(),
  ]);

  return (
    <CatalogueListingPage
      title={occasion.name}
      description={occasion.description ?? undefined}
      products={products}
      basePath={`/occasions/${occasion.slug}`}
      sort={sort}
      filterOptions={filterOptions}
      filterValues={{ category, collection, personalizable }}
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "Occasions", href: "/occasions" },
        { label: occasion.name },
      ]}
    />
  );
}
