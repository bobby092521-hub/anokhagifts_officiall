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
  DEFAULT_YOUTUBE_CHANNEL_URL,
  DEFAULT_YOUTUBE_HANDLE,
  YouTubeVideos,
} from "@/components/home/YouTubeVideos";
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
  let youtubeChannelUrl = DEFAULT_YOUTUBE_CHANNEL_URL;
  let youtubeHandle = DEFAULT_YOUTUBE_HANDLE;

  try {
    catalogue = await getHomepageCatalogue();
  } catch {
    loadError =
      "We could not load the homepage catalogue right now. Please try again shortly.";
  }

  try {
    banners = await getActiveBanners(5);
  } catch {
    banners = [];
  }

  try {
    const settings = await getPublicSiteSettings();
    instagramUsername = parseInstagramUsername(settings.social_instagram);
    instagramProfileUrl = profileUrlForUsername(instagramUsername);
    if (settings.social_youtube?.trim()) {
      youtubeChannelUrl = settings.social_youtube.trim();
      const match = youtubeChannelUrl.match(/@([^/?#]+)/);
      if (match?.[1]) youtubeHandle = match[1];
    }
  } catch {
    // Keep Instagram / YouTube defaults when settings are unavailable.
  }

  try {
    const blogResult = await getPublishedBlogPosts({ page: 1, pageSize: 4 });
    blogPreview = blogResult.items;
  } catch {
    blogPreview = [];
  }

  try {
    const feed = await getInstagramFeed({
      username: instagramUsername,
      limit: 6,
      refreshIfStaleHours: 12,
    });
    instagramItems = feed.items;
    instagramProfileUrl = feed.profileUrl || instagramProfileUrl;
    instagramUsername = feed.username || instagramUsername;
  } catch {
    instagramItems = [];
  }

  const heroBanners = banners.slice(0, 2);
  const featuredBanner = banners[2] ?? null;

  return (
    <>
      {loadError ? (
        <div className="container-brand pt-6">
          <Alert title="Catalogue unavailable" variant="error">
            {loadError}
          </Alert>
        </div>
      ) : null}
      <HeroSection banners={heroBanners} />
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
      <YouTubeVideos channelUrl={youtubeChannelUrl} handle={youtubeHandle} />
    </>
  );
}
