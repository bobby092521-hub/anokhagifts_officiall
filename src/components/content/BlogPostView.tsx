import Image from "next/image";
import Link from "next/link";
import { SafeImage } from "@/components/catalogue/SafeImage";
import { ButtonLink } from "@/components/ui/Button";

function looksLikeHtml(value: string): boolean {
  return /<[a-z][\s\S]*>/i.test(value);
}

function isWeakPlaceholder(url?: string | null): boolean {
  if (!url?.trim()) return true;
  return url.includes("/placeholders/");
}

export function BlogPostView({
  title,
  excerpt,
  content,
  featuredImage,
  coverImageUrl,
  coverImageAlt,
  publishedAt,
  authorName,
  ctaHref = "/shop",
  ctaLabel = "Shop gifts",
}: {
  title: string;
  excerpt?: string | null;
  content: string;
  featuredImage?: string | null;
  coverImageUrl?: string | null;
  coverImageAlt?: string | null;
  publishedAt?: Date | null;
  authorName?: string | null;
  ctaHref?: string;
  ctaLabel?: string;
}) {
  const featured = featuredImage?.trim() ?? "";
  const cover = coverImageUrl?.trim() ?? "";
  const useFeatured = Boolean(featured) && !isWeakPlaceholder(featured);
  const useCover =
    !useFeatured && Boolean(cover) && !isWeakPlaceholder(cover);
  const html = looksLikeHtml(content);

  return (
    <article className="container-brand max-w-3xl pb-20 pt-6">
      {publishedAt ? (
        <time
          dateTime={publishedAt.toISOString()}
          className="text-sm font-semibold uppercase tracking-wider text-muted"
        >
          {publishedAt.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
          {authorName ? ` · ${authorName}` : null}
        </time>
      ) : null}

      <h1 className="mt-4 font-heading text-hero text-brand-blue">{title}</h1>
      {excerpt ? <p className="mt-4 text-lg text-muted">{excerpt}</p> : null}

      <div className="relative mt-8 overflow-hidden rounded-brand-xl border border-soft-border bg-warm-ivory-deep">
        {useFeatured ? (
          <SafeImage
            src={featured}
            alt={title}
            width={1200}
            height={900}
            priority
            sizes="(max-width: 768px) 100vw, 768px"
            className="h-auto w-full object-contain"
          />
        ) : useCover ? (
          <SafeImage
            src={cover}
            alt={coverImageAlt || title}
            width={1200}
            height={900}
            priority
            sizes="(max-width: 768px) 100vw, 768px"
            className="h-auto w-full object-contain p-4 sm:p-6"
          />
        ) : (
          <div className="relative aspect-[16/10] bg-gradient-to-br from-[#0736a4] via-[#006c5c] to-[#d78a08]">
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
              <p className="max-w-sm text-center text-sm font-semibold text-white/95 sm:text-base">
                {title}
              </p>
            </div>
          </div>
        )}
      </div>

      {html ? (
        <div
          className="cms-content mt-10 text-base leading-relaxed text-charcoal md:text-lg"
          dangerouslySetInnerHTML={{ __html: content }}
        />
      ) : (
        <div className="mt-10 whitespace-pre-wrap text-base leading-relaxed text-charcoal md:text-lg">
          {content}
        </div>
      )}

      <div className="mt-12 flex flex-wrap items-center gap-3 rounded-brand-lg border border-soft-border bg-surface px-5 py-5">
        <p className="flex-1 text-sm text-muted md:text-base">
          Ready to turn this idea into a gift?
        </p>
        <ButtonLink href={ctaHref}>{ctaLabel}</ButtonLink>
        <Link
          href="/blog"
          className="text-sm font-semibold text-brand-blue underline-offset-2 hover:underline"
        >
          More articles
        </Link>
      </div>
    </article>
  );
}
