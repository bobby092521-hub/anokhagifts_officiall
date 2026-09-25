import Image from "next/image";
import Link from "next/link";
import type { BlogCardData } from "@/features/content/queries";
import type { ProductCardData } from "@/features/catalogue/types";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SafeImage } from "@/components/catalogue/SafeImage";
import { ButtonLink } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

const COVER_TONES = [
  "from-[#0736a4] via-[#006c5c] to-[#d78a08]",
  "from-[#6823a3] via-[#0736a4] to-[#006c5c]",
  "from-[#d78a08] via-[#6823a3] to-[#0736a4]",
  "from-[#006c5c] via-[#d78a08] to-[#6823a3]",
] as const;

function isVideoUrl(url: string): boolean {
  return /\.(mp4|webm|ogg)(\?|$)/i.test(url);
}

function isWeakPlaceholder(url: string): boolean {
  return !url || url.includes("/placeholders/");
}

function cleanTitle(title: string): string {
  return title.replace(/^\[DEV\]\s*/i, "");
}

function BlogMediaCard({
  post,
  index,
  coverProduct,
}: {
  post: BlogCardData;
  index: number;
  coverProduct?: ProductCardData | null;
}) {
  const featured = post.featuredImage?.trim() ?? "";
  const video = isVideoUrl(featured);
  const useFeaturedImage = Boolean(featured) && !isWeakPlaceholder(featured) && !video;
  const useFeaturedVideo = video;
  const useProductCover =
    !useFeaturedImage &&
    !useFeaturedVideo &&
    Boolean(coverProduct?.imageUrl) &&
    !isWeakPlaceholder(coverProduct!.imageUrl);
  const tone = COVER_TONES[index % COVER_TONES.length];

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-brand-lg border border-soft-border bg-surface shadow-brand-sm transition duration-300 hover:-translate-y-1 hover:shadow-brand-md">
      <div className="relative aspect-[4/5] overflow-hidden bg-warm-ivory-deep">
        <Link
          href={post.href}
          className="absolute inset-0 z-[1]"
          aria-label={`Read ${cleanTitle(post.title)}`}
        >
          <span className="sr-only">{cleanTitle(post.title)}</span>
        </Link>

        {useFeaturedVideo ? (
          <video
            className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
            src={featured}
            muted
            loop
            playsInline
            autoPlay
            preload="metadata"
            aria-hidden
          />
        ) : useFeaturedImage ? (
          <SafeImage
            src={featured}
            alt={cleanTitle(post.title)}
            fill
            sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="transition duration-500 group-hover:scale-[1.03]"
          />
        ) : useProductCover ? (
          <SafeImage
            src={coverProduct!.imageUrl}
            alt={coverProduct!.imageAlt || cleanTitle(post.title)}
            fill
            sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="transition duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div
            className={`absolute inset-0 bg-gradient-to-br ${tone} transition duration-500 group-hover:scale-[1.03]`}
          >
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6">
              <span className="relative inline-flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-white shadow-brand-md ring-1 ring-white/40 sm:h-24 sm:w-24">
                <Image
                  src="/anokhagift-icon.png"
                  alt=""
                  width={96}
                  height={96}
                  className="h-[82%] w-[82%] object-contain"
                />
              </span>
              <span className="rounded-full bg-white/15 px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-white backdrop-blur-sm">
                Anokha Journal
              </span>
            </div>
          </div>
        )}

        <div className="pointer-events-none absolute left-3 top-3 z-[2] flex flex-col gap-2">
          <Badge variant={useFeaturedVideo ? "purple" : "gold"}>
            {useFeaturedVideo ? "Video" : "Blog"}
          </Badge>
        </div>

        <div className="absolute right-3 top-3 z-[2]">
          <Link
            href={post.href}
            aria-label={`Open ${cleanTitle(post.title)}`}
            className="btn-tap inline-flex w-11 items-center justify-center rounded-full border border-soft-border bg-white/95 text-sm font-semibold text-charcoal shadow-sm"
          >
            {useFeaturedVideo ? "▶" : "View"}
          </Link>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted">
          {post.publishedAt
            ? post.publishedAt.toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })
            : "Journal"}
          {post.authorName ? ` · ${post.authorName}` : null}
        </p>
        <h3 className="font-heading text-product-title text-charcoal">
          <Link href={post.href} className="transition hover:text-brand-blue">
            {cleanTitle(post.title)}
          </Link>
        </h3>
        {post.excerpt ? (
          <p className="line-clamp-2 text-sm text-muted">{post.excerpt}</p>
        ) : null}
        <div className="mt-auto pt-2">
          <Link
            href={post.href}
            className="text-sm font-semibold text-brand-blue transition hover:text-brand-gold"
          >
            {useFeaturedVideo ? "Watch story →" : "Read article →"}
          </Link>
        </div>
      </div>
    </article>
  );
}

export function BlogPreview({
  posts,
  coverProducts = [],
}: {
  posts: BlogCardData[];
  coverProducts?: ProductCardData[];
}) {
  if (!posts.length) return null;

  return (
    <section
      className="container-brand py-16 md:py-20"
      aria-labelledby="blog-preview-heading"
    >
      <SectionHeading
        id="blog-preview-heading"
        eyebrow="Inspiration"
        title="From the blog"
        description="Gifting ideas and personalization tips — shown like our best sellers, with rich images or short videos."
      />
      <div
        className={
          posts.length >= 4
            ? "grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4"
            : "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
        }
      >
        {posts.map((post, index) => (
          <BlogMediaCard
            key={post.id}
            post={post}
            index={index}
            coverProduct={coverProducts[index] ?? null}
          />
        ))}
      </div>
      <div className="mt-10 text-center">
        <ButtonLink href="/blog" variant="secondary">
          View all blog posts
        </ButtonLink>
      </div>
    </section>
  );
}
