import { getCollectionBySlug, getCollectionProducts } from "@/features/catalogue/queries";
import { CatalogueListingPage } from "@/components/catalogue/CatalogueListingPage";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { EmptyState } from "@/components/ui/States";
import { buildPageMetadata } from "@/lib/seo";
import {
  DEFAULT_PAGE_SIZE,
  parsePage,
  parseSort,
} from "@/lib/pagination";

export const revalidate = 300;

export const metadata = buildPageMetadata({
  title: "Corporate gifts",
  description: "Bulk and branded gifting for teams, clients, and events  coming soon.",
  path: "/corporate-gifts",
});

type SearchParams = Promise<{ page?: string; sort?: string }>;

export default async function CorporateGiftsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const collection = await getCollectionBySlug("corporate-gifts");
  const params = await searchParams;
  const page = parsePage(params.page);
  const sort = parseSort(params.sort);

  if (collection) {
    const products = await getCollectionProducts("corporate-gifts", {
      page,
      pageSize: DEFAULT_PAGE_SIZE,
      sort,
    });
    if (products.total > 0) {
      return (
        <CatalogueListingPage
          title={collection.name}
          description={collection.description ?? "Corporate and bulk gifting from Anokha Gift."}
          products={products}
          basePath="/corporate-gifts"
          sort={sort}
          breadcrumbs={[
            { label: "Home", href: "/" },
            { label: "Corporate gifts" },
          ]}
        />
      );
    }
  }

  return (
    <div>
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Corporate gifts" }]} />
      <section className="container-brand pb-20 pt-4">
        <EmptyState
          title="Corporate gifting"
          description="Bulk orders, branding, and invoicing for teams and events will be available here soon. Contact us in the meantime via the contact page."
          actionHref="/contact"
          actionLabel="Contact us"
        />
      </section>
    </div>
  );
}
