import type { BannerData } from "@/features/content/types";
import { HeroBannerSlider } from "@/components/home/HeroBannerSlider";

/**
 * Homepage hero shows CMS banners in a responsive slider.
 * Desktop and mobile artworks are switched via CSS; copy lives in the images.
 */
export function HeroSection({ banners }: { banners: BannerData[] }) {
  return <HeroBannerSlider banners={banners} />;
}
