import Link from "next/link";
import type { BlogCardData } from "@/features/content/queries";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SafeImage } from "@/components/catalogue/SafeImage";
import { ButtonLink } from "@/components/ui/Button";

export function BlogPreview({ posts }: { posts: BlogCardData[] }) {
  if (!posts.length) return null;

  return (
    <section className="container-brand py-16 md:py-20" aria-labelledby="blog-preview-heading">
      <SectionHeading
        id="blog-preview-heading"
        eyebrow="Journal"
        title="From the blog"
        description="Gifting ideas, personalization tips, and celebration inspiration."
      />
      <div className="grid gap-6 md:grid-cols-3">
        {posts.map((post) => (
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
                <h3 className="font-heading text-xl text-charcoal transition hover:text-brand-blue">
                  {post.title}
                </h3>
                {post.excerpt ? (
                  <p className="mt-2 line-clamp-3 text-sm text-muted">{post.excerpt}</p>
                ) : null}
              </div>
            </Link>
          </article>
        ))}
      </div>
      <div className="mt-10 text-center">
        <ButtonLink href="/blog" variant="secondary">
          Read all posts
        </ButtonLink>
      </div>
    </section>
  );
}
