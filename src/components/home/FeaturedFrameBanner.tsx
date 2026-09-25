import Link from "next/link";
import Image from "next/image";
import type { BannerData } from "@/features/content/queries";
import { SafeImage } from "@/components/catalogue/SafeImage";

/**
 * Mid-page featured banner shows CMS artwork only.
 * Title / subtitle / CTA are designed into the banner image — no HTML overlay.
 */
export function FeaturedFrameBanner({ banner }: { banner?: BannerData | null }) {
  if (!banner) return null;

  const image = banner.desktopImageUrl || banner.mobileImageUrl;
  const alt =
    banner.title?.trim() ||
    "Anokha Gifts featured personalized photo frames";
  const href = banner.ctaUrl?.trim() || "";

  const media = (
    <div className="relative aspect-[21/9] min-h-[14rem] w-full overflow-hidden rounded-brand-xl shadow-brand-lg sm:min-h-[18rem] md:min-h-[22rem]">
      {image ? (
        <SafeImage
          src={image}
          alt={alt}
          fill
          className="object-cover object-center"
          sizes="(max-width: 1440px) 100vw, 1152px"
        />
      ) : (
        <Image
          src="/placeholders/featured-banner.svg"
          alt={alt}
          fill
          className="object-cover object-center"
          sizes="(max-width: 1440px) 100vw, 1152px"
        />
      )}
    </div>
  );

  return (
    <section className="container-brand py-8 md:py-12" aria-label={alt}>
      {href ? (
        <Link href={href} className="block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue">
          {media}
        </Link>
      ) : (
        media
      )}
    </section>
  );
}
