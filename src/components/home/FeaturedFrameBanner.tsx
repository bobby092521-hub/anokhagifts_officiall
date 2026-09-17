import Image from "next/image";
import { ButtonLink } from "@/components/ui/Button";
import type { BannerData } from "@/features/content/queries";
import { SafeImage } from "@/components/catalogue/SafeImage";

export function FeaturedFrameBanner({ banner }: { banner?: BannerData | null }) {
  if (!banner) return null;

  const image = banner.desktopImageUrl || banner.mobileImageUrl;
  const title = banner.title || "Personalized frames that feel one-of-a-kind";
  const subtitle =
    banner.subtitle ||
    "Start with a favourite photo, add a message, and create a gift that feels uniquely Anokha.";
  const href = banner.ctaUrl || "/photo-frames";
  const cta = banner.ctaLabel || "Explore frames";

  return (
    <section className="container-brand py-8 md:py-12" aria-labelledby="featured-heading">
      <div className="relative overflow-hidden rounded-brand-xl shadow-brand-lg">
        <div className="absolute inset-0">
          {image ? (
            <SafeImage
              src={image}
              alt=""
              fill
              className="object-cover"
              sizes="(max-width: 1440px) 100vw, 1152px"
            />
          ) : (
            <Image
              src="/placeholders/featured-banner.svg"
              alt=""
              fill
              className="object-cover"
              sizes="(max-width: 1440px) 100vw, 1152px"
            />
          )}
        </div>
        <div className="relative grid min-h-[22rem] items-center bg-gradient-to-r from-brand-blue/90 via-brand-blue/70 to-transparent px-6 py-12 md:px-12">
          <div className="max-w-xl text-white">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-gold">
              Featured
            </p>
            <h2 id="featured-heading" className="mt-3 font-heading text-section text-white">
              {title}
            </h2>
            <p className="mt-4 text-white/90">{subtitle}</p>
            <div className="mt-6">
              <ButtonLink href={href}>{cta}</ButtonLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
