import Image from "next/image";
import { ButtonLink } from "@/components/ui/Button";
import type { BannerData } from "@/features/content/queries";
import { SafeImage } from "@/components/catalogue/SafeImage";

const DEFAULT_HEADLINE = "Make Every Moment Uniquely Anokha";

export function HeroSection({ banner }: { banner?: BannerData | null }) {
  const headline = banner?.title?.trim() || DEFAULT_HEADLINE;
  const subtitle =
    banner?.subtitle?.trim() ||
    "Thoughtful personalized gifts and photo frames that turn everyday memories into keepsakes worth celebrating.";
  const desktopImage = banner?.desktopImageUrl || "/placeholders/hero.svg";
  const mobileImage = banner?.mobileImageUrl || desktopImage;
  const primaryHref = banner?.ctaUrl || "/personalized-gifts";
  const primaryLabel = banner?.ctaLabel || "Shop Personalized Gifts";

  return (
    <section className="relative overflow-hidden" aria-labelledby="hero-heading">
      <div className="absolute inset-0">
        <div className="relative hidden h-full w-full md:block">
          {banner?.desktopImageUrl ? (
            <SafeImage
              src={desktopImage}
              alt=""
              fill
              priority
              className="object-cover"
              sizes="100vw"
            />
          ) : (
            <Image
              src={desktopImage}
              alt="Premium personalized gifting lifestyle scene"
              fill
              priority
              className="object-cover"
              sizes="100vw"
            />
          )}
        </div>
        <div className="relative block h-full w-full md:hidden">
          {banner?.mobileImageUrl || banner?.desktopImageUrl ? (
            <SafeImage
              src={mobileImage}
              alt=""
              fill
              priority
              className="object-cover"
              sizes="100vw"
            />
          ) : (
            <Image
              src={mobileImage}
              alt="Premium personalized gifting lifestyle scene"
              fill
              priority
              className="object-cover"
              sizes="100vw"
            />
          )}
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-surface-deep/90 via-surface-deep/70 to-brand-blue/35" />
      </div>

      <div className="container-brand relative grid min-h-[78vh] items-center py-16 md:min-h-[84vh] md:py-24">
        <div className="max-w-2xl animate-rise text-white">
          <p className="mb-4 font-sans text-sm font-semibold uppercase tracking-[0.2em] text-brand-gold">
            Anokha Gift
          </p>
          <h1 id="hero-heading" className="text-hero font-heading text-white">
            {headline}
          </h1>
          <p className="mt-5 max-w-xl text-base text-white/90 md:text-lg">{subtitle}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href={primaryHref} size="lg">
              {primaryLabel}
            </ButtonLink>
            <ButtonLink
              href="/photo-frames"
              variant="outline"
              size="lg"
              className="border-white text-white hover:bg-white hover:text-brand-blue"
            >
              Explore Photo Frames
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
