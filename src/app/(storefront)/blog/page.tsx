import Link from "next/link";
import { getPublishedBlogPosts } from "@/features/content/queries";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { SafeImage } from "@/components/catalogue/SafeImage";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { CataloguePagination } from "@/components/catalogue/ProductListing";
import { EmptyState } from "@/components/ui/States";
import { buildPageMetadata } from "@/lib/seo";
import { parsePage } from "@/lib/pagination";
import type { ProductSort } from "@/lib/pagination";

export const revalidate = 300;

export const metadata = buildPageMetadata({
  title: "Blog",
  description: "Gifting ideas, personalization tips, and stories from Anokha Gift.",
  path: "/blog",
});

type SearchParams = Promise<{ page?: string }>;

export default async function BlogIndexPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const page = parsePage(params.page);
  const result = await getPublishedBlogPosts({ page, pageSize: 12 });
  const sort: ProductSort = "featured";

  return (
    <div>
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Blog" }]} />
      <section className="container-brand pb-20 pt-4">
        <SectionHeading
          align="left"
          title="Anokha Journal"
          description="Ideas for thoughtful gifting and personalized keepsakes."
        />
        {result.items.length ? (
          <>
            <div className="mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {result.items.map((post) => (
                <article
                  key={post.id}
                  className="overflow-hidden rounded-brand-lg border border-soft-border bg-surface shadow-brand-sm"
                >
                  <Link href={post.href} className="block">
                    <div className="relative aspect-[16/10] bg-warm-ivory-deep">
                      <SafeImage
                        src={post.featuredImage}
                        alt=""
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover"
                      />
                    </div>
                    <div className="p-5">
                      {post.publishedAt ? (
                        <time
                          dateTime={post.publishedAt.toISOString()}
                          className="text-xs font-semibold uppercase tracking-wider text-muted"
                        >
                          {post.publishedAt.toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </time>
                      ) : null}
                      <h2 className="mt-2 font-heading text-2xl text-charcoal transition hover:text-brand-blue">
                        {post.title}
                      </h2>
                      {post.excerpt ? (
                        <p className="mt-2 line-clamp-3 text-sm text-muted">{post.excerpt}</p>
                      ) : null}
                    </div>
                  </Link>
                </article>
              ))}
            </div>
            <CataloguePagination
              basePath="/blog"
              page={result.page}
              totalPages={result.totalPages}
              sort={sort}
            />
          </>
        ) : (
          <div className="mt-10">
            <EmptyState
              title="No posts yet"
              description="Blog articles will appear here once published."
            />
          </div>
        )}
      </section>
    </div>
  );
}
