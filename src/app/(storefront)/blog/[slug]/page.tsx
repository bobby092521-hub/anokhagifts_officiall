import { notFound } from "next/navigation";
import { getBlogPostBySlug } from "@/features/content/queries";
import { getBestsellers } from "@/features/catalogue/queries";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { BlogPostView } from "@/components/content/BlogPostView";
import { buildPageMetadata } from "@/lib/seo";

export const revalidate = 300;

type Params = Promise<{ slug: string }>;

function isWeakPlaceholder(url?: string | null): boolean {
  if (!url?.trim()) return true;
  return url.includes("/placeholders/");
}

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
  const image = !isWeakPlaceholder(post.featuredImage)
    ? post.featuredImage ?? undefined
    : undefined;
  return buildPageMetadata({
    title: post.seoTitle ?? post.title,
    description: post.seoDescription ?? post.excerpt ?? post.title,
    path: `/blog/${post.slug}`,
    image,
  });
}

export default async function BlogPostPage({ params }: { params: Params }) {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);
  if (!post) notFound();

  const bestsellers = await getBestsellers(4).catch(() => []);
  const cover = bestsellers.find(
    (p) => p.imageUrl && !isWeakPlaceholder(p.imageUrl),
  );

  const cta =
    slug.includes("occasion")
      ? { href: "/occasions", label: "Shop by occasion" }
      : slug.includes("personalization")
        ? { href: "/personalized-gifts", label: "Shop personalized gifts" }
        : { href: "/category/personalized-photo-frames", label: "Shop photo frames" };

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Blog", href: "/blog" },
          { label: post.title },
        ]}
      />
      <BlogPostView
        title={post.title}
        excerpt={post.excerpt}
        content={post.content}
        featuredImage={post.featuredImage}
        coverImageUrl={cover?.imageUrl}
        coverImageAlt={cover?.imageAlt || cover?.name}
        publishedAt={post.publishedAt}
        authorName={post.authorName}
        ctaHref={cta.href}
        ctaLabel={cta.label}
      />
    </div>
  );
}
