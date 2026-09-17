import { notFound } from "next/navigation";
import { getRecipientBySlug, getRecipientProducts } from "@/features/catalogue/queries";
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
  const recipient = await getRecipientBySlug(slug);
  if (!recipient) {
    return buildPageMetadata({
      title: "Recipient not found",
      description: "This recipient category could not be found.",
      path: `/recipients/${slug}`,
      noIndex: true,
    });
  }
  return buildPageMetadata({
    title: recipient.name,
    description:
      recipient.description ?? `Personalized gifts for ${recipient.name}.`,
    path: `/recipients/${recipient.slug}`,
    image: recipient.imageUrl ?? undefined,
  });
}

export default async function RecipientDetailPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const { slug } = await params;
  const recipient = await getRecipientBySlug(slug);
  if (!recipient) notFound();

  const query = await searchParams;
  const page = parsePage(query.page);
  const sort = parseSort(query.sort);
  const products = await getRecipientProducts(slug, {
    page,
    pageSize: DEFAULT_PAGE_SIZE,
    sort,
  });

  return (
    <CatalogueListingPage
      title={recipient.name}
      description={recipient.description ?? undefined}
      products={products}
      basePath={`/recipients/${recipient.slug}`}
      sort={sort}
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "Recipients", href: "/recipients" },
        { label: recipient.name },
      ]}
    />
  );
}
