import Link from "next/link";
import Image from "next/image";
import type { BannerData } from "@/features/content/queries";
import { SafeImage } from "@/components/catalogue/SafeImage";

/**
 * Homepage hero shows the CMS banner image only.
 * Copy/CTAs are designed into the artwork — no HTML overlay.
 * Whole banner links to the CMS CTA URL (defaults to New Arrivals).
 */
export function HeroSection({ banner }: { banner?: BannerData | null }) {
  const desktopImage = banner?.desktopImageUrl || "/placeholders/hero.svg";
  const mobileImage = banner?.mobileImageUrl || desktopImage;
  const alt =
    banner?.title?.trim() ||
    "Anokha Gifts — personalized gifts for every occasion";
  const href = banner?.ctaUrl?.trim() || "/new-arrivals";

  const media = (
    <>
      <div className="relative hidden aspect-[21/9] w-full min-h-[320px] md:block md:min-h-[420px] lg:min-h-[520px]">
        {banner?.desktopImageUrl ? (
          <SafeImage
            src={desktopImage}
            alt={alt}
            fill
            priority
            className="object-cover object-center"
            sizes="100vw"
          />
        ) : (
          <Image
            src={desktopImage}
            alt={alt}
            fill
            priority
            className="object-cover object-center"
            sizes="100vw"
          />
        )}
      </div>
      <div className="relative block aspect-[4/5] w-full min-h-[360px] md:hidden">
        {banner?.mobileImageUrl || banner?.desktopImageUrl ? (
          <SafeImage
            src={mobileImage}
            alt={alt}
            fill
            priority
            className="object-cover object-center"
            sizes="100vw"
          />
        ) : (
          <Image
            src={mobileImage}
            alt={alt}
            fill
            priority
            className="object-cover object-center"
            sizes="100vw"
          />
        )}
      </div>
    </>
  );

  return (
    <section className="relative overflow-hidden" aria-label={alt}>
      <Link
        href={href}
        className="block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
        aria-label={`${alt} — open ${href === "/new-arrivals" ? "New Arrivals" : "featured collection"}`}
      >
        {media}
      </Link>
    </section>
  );
}
