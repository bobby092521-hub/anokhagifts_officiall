"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { BannerData } from "@/features/content/types";
import { SafeImage } from "@/components/catalogue/SafeImage";
import { cn } from "@/lib/utils";

const AUTO_MS = 5000;
const TRANSITION_MS = 600;

function BannerSlide({
  banner,
  priority,
}: {
  banner: BannerData;
  priority?: boolean;
}) {
  const desktopImage = banner.desktopImageUrl || banner.mobileImageUrl || "";
  const mobileImage = banner.mobileImageUrl || desktopImage;
  const alt =
    banner.title?.trim() ||
    "Anokha Gifts — personalized gifts for every occasion";
  const href = banner.ctaUrl?.trim() || "/new-arrivals";

  const media = (
    <>
      {/* Desktop — match banner art ratio so text/icons are not cropped */}
      <div className="relative hidden aspect-[1916/821] w-full md:block">
        {desktopImage ? (
          <SafeImage
            src={desktopImage}
            alt={alt}
            fill
            priority={priority}
            className="object-cover object-center"
            sizes="100vw"
          />
        ) : null}
      </div>
      {/* Mobile — full portrait slide without cutting content */}
      <div className="relative block aspect-[2/3] w-full md:hidden">
        {mobileImage ? (
          <SafeImage
            src={mobileImage}
            alt={alt}
            fill
            priority={priority}
            className="object-cover object-center"
            sizes="100vw"
          />
        ) : null}
      </div>
    </>
  );

  return (
    <Link
      href={href}
      className="block w-full shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
      aria-label={`${alt} — open featured collection`}
    >
      {media}
    </Link>
  );
}

export function HeroBannerSlider({ banners }: { banners: BannerData[] }) {
  const slides =
    banners.length > 0
      ? banners
      : [
          {
            id: "fallback",
            title: "Anokha Gifts",
            subtitle: null,
            desktopImageUrl: "/placeholders/hero.svg",
            mobileImageUrl: "/placeholders/hero.svg",
            ctaLabel: null,
            ctaUrl: "/new-arrivals",
            sortOrder: 0,
          } satisfies BannerData,
        ];

  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = slides.length;

  useEffect(() => {
    setIndex((current) => Math.min(current, Math.max(0, count - 1)));
  }, [count]);

  useEffect(() => {
    if (paused || count <= 1) return;
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % count);
    }, AUTO_MS);
    return () => window.clearInterval(timer);
  }, [paused, count]);

  return (
    <section
      className="relative overflow-hidden"
      aria-roledescription="carousel"
      aria-label="Homepage banners"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setPaused(false);
        }
      }}
    >
      <div className="overflow-hidden">
        <div
          className="flex ease-in-out"
          style={{
            transform: `translateX(-${index * 100}%)`,
            transitionDuration: `${TRANSITION_MS}ms`,
            transitionProperty: "transform",
          }}
        >
          {slides.map((banner, slideIndex) => (
            <div key={banner.id} className="w-full shrink-0">
              <BannerSlide banner={banner} priority={slideIndex === 0} />
            </div>
          ))}
        </div>
      </div>

      {count > 1 ? (
        <>
          <button
            type="button"
            className="absolute left-3 top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-brand-navy shadow-md backdrop-blur transition hover:bg-white md:flex"
            aria-label="Previous banner"
            onClick={() => setIndex((current) => (current - 1 + count) % count)}
          >
            ‹
          </button>
          <button
            type="button"
            className="absolute right-3 top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-brand-navy shadow-md backdrop-blur transition hover:bg-white md:flex"
            aria-label="Next banner"
            onClick={() => setIndex((current) => (current + 1) % count)}
          >
            ›
          </button>
          <div className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 gap-2 sm:bottom-4">
            {slides.map((banner, dotIndex) => (
              <button
                key={banner.id}
                type="button"
                aria-label={`Go to banner ${dotIndex + 1}`}
                aria-current={dotIndex === index}
                className={cn(
                  "h-2.5 w-2.5 rounded-full transition",
                  dotIndex === index
                    ? "bg-white shadow"
                    : "bg-white/50 hover:bg-white/80",
                )}
                onClick={() => setIndex(dotIndex)}
              />
            ))}
          </div>
        </>
      ) : null}
    </section>
  );
}
