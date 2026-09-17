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

type Params = Promise<{ slug: string }>;
type SearchParams = Promise<{ page?: string; sort?: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const { slug } = await params;
  const collection = await getCollectionBySlug(slug);
  if (!collection) {
    return buildPageMetadata({
      title: "Collection not found",
      description: "This collection could not be found.",
      path: `/collections/${slug}`,
      noIndex: true,
    });
  }
  return buildPageMetadata({
    title: collection.seoTitle ?? collection.name,
    description:
      collection.seoDescription ??
      collection.description ??
      `Shop the ${collection.name} collection at Anokha Gift.`,
    path: `/collections/${collection.slug}`,
    image: collection.imageUrl ?? undefined,
  });
}

export default async function CollectionPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const { slug } = await params;
  const collection = await getCollectionBySlug(slug);
  if (!collection) notFound();

  const query = await searchParams;
  const page = parsePage(query.page);
  const sort = parseSort(query.sort);
  const products = await getCollectionProducts(slug, {
    page,
    pageSize: DEFAULT_PAGE_SIZE,
    sort,
  });

  return (
    <CatalogueListingPage
      title={collection.name}
      description={collection.description ?? undefined}
      products={products}
      basePath={`/collections/${collection.slug}`}
      sort={sort}
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "Shop", href: "/shop" },
        { label: collection.name },
      ]}
    />
  );
}
