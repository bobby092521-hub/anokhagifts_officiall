import { notFound } from "next/navigation";
import { getBlogPostBySlug } from "@/features/content/queries";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { SafeImage } from "@/components/catalogue/SafeImage";
import { buildPageMetadata } from "@/lib/seo";

export const revalidate = 300;

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);
  if (!post) {
    return buildPageMetadata({
      title: "Post not found",
      description: "This blog post could not be found.",
      path: `/blog/${slug}`,
      noIndex: true,
    });
  }
  return buildPageMetadata({
    title: post.seoTitle ?? post.title,
    description: post.seoDescription ?? post.excerpt ?? post.title,
    path: `/blog/${post.slug}`,
    image: post.featuredImage,
  });
}

export default async function BlogPostPage({ params }: { params: Params }) {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);
  if (!post) notFound();

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Blog", href: "/blog" },
          { label: post.title },
        ]}
      />
      <article className="container-brand max-w-3xl pb-20 pt-6">
        {post.publishedAt ? (
          <time
            dateTime={post.publishedAt.toISOString()}
            className="text-sm font-semibold uppercase tracking-wider text-muted"
          >
            {post.publishedAt.toLocaleDateString("en-IN", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
            {post.authorName ? ` · ${post.authorName}` : null}
          </time>
        ) : null}
        <h1 className="mt-4 font-heading text-hero text-brand-blue">{post.title}</h1>
        {post.excerpt ? <p className="mt-4 text-lg text-muted">{post.excerpt}</p> : null}
        <div className="relative mt-8 aspect-[16/10] overflow-hidden rounded-brand-xl bg-warm-ivory-deep">
          <SafeImage
            src={post.featuredImage}
            alt=""
            fill
            priority
            sizes="(max-width: 768px) 100vw, 768px"
            className="object-cover"
          />
        </div>
        <div className="prose prose-neutral mt-10 max-w-none whitespace-pre-wrap text-base leading-relaxed text-charcoal">
          {post.content}
        </div>
      </article>
    </div>
  );
}
