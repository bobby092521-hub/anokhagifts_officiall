export type BannerData = {
  id: string;
  title: string;
  subtitle: string | null;
  desktopImageUrl: string | null;
  mobileImageUrl: string | null;
  ctaLabel: string | null;
  ctaUrl: string | null;
  sortOrder: number;
};

export type InstagramFeedItem = {
  id: string;
  permalink: string;
  imageUrl: string;
  caption?: string | null;
  mediaType?: string | null;
};
