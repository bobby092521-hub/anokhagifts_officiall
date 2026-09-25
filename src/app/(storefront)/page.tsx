import { getHomepageCatalogue } from "@/features/catalogue/queries";
import { getActiveBanners, getPublicSiteSettings, getPublishedBlogPosts } from "@/features/content/queries";
import { Alert } from "@/components/ui/Alert";
import { HeroSection } from "@/components/home/HeroSection";
import { ShopByCategory } from "@/components/home/ShopByCategory";
import { ShopByOccasion } from "@/components/home/ShopByOccasion";
import { BestSellers } from "@/components/home/BestSellers";
import { CreateYourGift } from "@/components/home/CreateYourGift";
import { FeaturedFrameBanner } from "@/components/home/FeaturedFrameBanner";
import { GiftsByRecipient } from "@/components/home/GiftsByRecipient";
import { WhyLoveAnokha } from "@/components/home/WhyLoveAnokha";
import { Testimonials } from "@/components/home/Testimonials";
import { BlogPreview } from "@/components/home/BlogPreview";
import { InstagramGallery } from "@/components/home/InstagramGallery";
import {
  DEFAULT_INSTAGRAM_PROFILE_URL,
  DEFAULT_INSTAGRAM_USERNAME,
  getInstagramFeed,
  parseInstagramUsername,
  profileUrlForUsername,
} from "@/lib/instagram/feed";

export const revalidate = 300;

export default async function HomePage() {
  let loadError: string | null = null;
  let catalogue: Awaited<ReturnType<typeof getHomepageCatalogue>> | null = null;
  let banners: Awaited<ReturnType<typeof getActiveBanners>> = [];
  let blogPreview: Awaited<ReturnType<typeof getPublishedBlogPosts>>["items"] = [];
  let instagramUsername = DEFAULT_INSTAGRAM_USERNAME;
  let instagramProfileUrl = DEFAULT_INSTAGRAM_PROFILE_URL;
  let instagramItems: Awaited<ReturnType<typeof getInstagramFeed>>["items"] = [];

  try {
    const [catalogueResult, bannersResult, settings, blogResult] = await Promise.all([
      getHomepageCatalogue(),
      getActiveBanners(5),
      getPublicSiteSettings(),
      getPublishedBlogPosts({ page: 1, pageSize: 4 }),
    ]);
    catalogue = catalogueResult;
    banners = bannersResult;
    blogPreview = blogResult.items;
    instagramUsername = parseInstagramUsername(settings.social_instagram);
    instagramProfileUrl = profileUrlForUsername(instagramUsername);

    const feed = await getInstagramFeed({
      username: instagramUsername,
      limit: 6,
      refreshIfStaleHours: 12,
    });
    instagramItems = feed.items;
    instagramProfileUrl = feed.profileUrl || instagramProfileUrl;
    instagramUsername = feed.username || instagramUsername;
  } catch (err) {
    console.error("[homepage] catalogue load failed", err);
    loadError =
      "We could not load the homepage catalogue right now. Please try again shortly.";
  }

  const heroBanner = banners[0] ?? null;
  const featuredBanner = banners[1] ?? null;

  return (
    <>
      {loadError ? (
        <div className="container-brand pt-6">
          <Alert title="Catalogue unavailable" variant="error">
            {loadError}
          </Alert>
        </div>
      ) : null}
      <HeroSection banner={heroBanner} />
      {catalogue ? (
        <>
          <ShopByCategory categories={catalogue.categories} />
          <ShopByOccasion occasions={catalogue.occasions} />
          <BestSellers products={catalogue.bestsellers} />
        </>
      ) : null}
      <CreateYourGift />
      <FeaturedFrameBanner banner={featuredBanner} />
      {catalogue ? <GiftsByRecipient recipients={catalogue.recipients} /> : null}
      <WhyLoveAnokha />
      <Testimonials />
      <BlogPreview
        posts={blogPreview}
        coverProducts={catalogue?.bestsellers ?? []}
      />
      <InstagramGallery
        items={instagramItems}
        profileUrl={instagramProfileUrl}
        username={instagramUsername}
      />
    </>
  );
}
