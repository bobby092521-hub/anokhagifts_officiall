import { notFound, redirect } from "next/navigation";
import { getCategoryBySlug, getCategoryProducts } from "@/features/catalogue/queries";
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
  if (slug === "photo-frames") {
    return buildPageMetadata({
      title: "Personalized photo frames",
      description: "Shop personalized photo frames at Anokha Gift.",
      path: "/category/personalized-photo-frames",
    });
  }
  const category = await getCategoryBySlug(slug);
  if (!category) {
    return buildPageMetadata({
      title: "Category not found",
      description: "This category could not be found.",
      path: `/category/${slug}`,
      noIndex: true,
    });
  }
  return buildPageMetadata({
    title: category.seoTitle ?? category.name,
    description:
      category.seoDescription ??
      category.description ??
      `Shop ${category.name} at Anokha Gift.`,
    path: `/category/${category.slug}`,
    image: category.imageUrl ?? undefined,
  });
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const { slug } = await params;
  if (slug === "photo-frames") {
    redirect("/category/personalized-photo-frames");
  }

  const category = await getCategoryBySlug(slug);
  if (!category) notFound();

  const query = await searchParams;
  const page = parsePage(query.page);
  const sort = parseSort(query.sort);
  const products = await getCategoryProducts(slug, {
    page,
    pageSize: DEFAULT_PAGE_SIZE,
    sort,
  });

  const breadcrumbs = [
    { label: "Home", href: "/" },
    { label: "Shop", href: "/shop" },
    ...(category.parent
      ? [
          {
            label: category.parent.name,
            href: `/category/${category.parent.slug}`,
          },
        ]
      : []),
    { label: category.name },
  ];

  return (
    <CatalogueListingPage
      title={category.name}
      description={category.description ?? undefined}
      products={products}
      basePath={`/category/${category.slug}`}
      sort={sort}
      breadcrumbs={breadcrumbs}
      subcategories={category.children.map((child) => ({
        label: child.name,
        href: `/category/${child.slug}`,
      }))}
    />
  );
}
