import type { MetadataRoute } from "next";
import { BRAND } from "@/lib/brand";
import {
  getPublishedCategorySlugs,
  getPublishedCollectionSlugs,
  getPublishedProductSlugs,
  getActiveOccasions,
  getActiveRecipients,
} from "@/features/catalogue/queries";
import { getPublishedBlogSlugs, getPublishedPageSlugs } from "@/features/content/queries";

const STATIC_ROUTES = [
  "",
  "/shop",
  "/personalized-gifts",
  "/photo-frames",
  "/occasions",
  "/recipients",
  "/new-arrivals",
  "/best-sellers",
  "/corporate-gifts",
  "/track-order",
  "/search",
  "/about",
  "/contact",
  "/faq",
  "/shipping-policy",
  "/replacement-policy",
  "/privacy-policy",
  "/terms",
  "/book-an-appointment",
  "/blog",
] as const;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lastModified = new Date();

  let productSlugs: string[] = [];
  let categorySlugs: string[] = [];
  let collectionSlugs: string[] = [];
  let occasionSlugs: string[] = [];
  let recipientSlugs: string[] = [];
  let pageSlugs: string[] = [];
  let blogSlugs: string[] = [];

  try {
    const [products, categories, collections, occasions, recipients, pages, blogs] =
      await Promise.all([
        getPublishedProductSlugs(),
        getPublishedCategorySlugs(),
        getPublishedCollectionSlugs(),
        getActiveOccasions(500),
        getActiveRecipients(500),
        getPublishedPageSlugs(),
        getPublishedBlogSlugs(),
      ]);
    productSlugs = products;
    categorySlugs = categories;
    collectionSlugs = collections;
    occasionSlugs = occasions.map((o) => o.slug);
    recipientSlugs = recipients.map((r) => r.slug);
    pageSlugs = pages;
    blogSlugs = blogs;
  } catch {
    // Fall back to static routes only if the database is unavailable.
  }

  const staticEntries: MetadataRoute.Sitemap = STATIC_ROUTES.map((route) => ({
    url: `${BRAND.siteUrl}${route || "/"}`,
    lastModified,
    changeFrequency: route === "" ? "daily" : "weekly",
    priority: route === "" ? 1 : 0.7,
  }));

  const dynamicEntries: MetadataRoute.Sitemap = [
    ...productSlugs.map((slug) => ({
      url: `${BRAND.siteUrl}/products/${slug}`,
      lastModified,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...categorySlugs.map((slug) => ({
      url: `${BRAND.siteUrl}/category/${slug}`,
      lastModified,
      changeFrequency: "weekly" as const,
      priority: 0.75,
    })),
    ...collectionSlugs.map((slug) => ({
      url: `${BRAND.siteUrl}/collections/${slug}`,
      lastModified,
      changeFrequency: "weekly" as const,
      priority: 0.75,
    })),
    ...occasionSlugs.map((slug) => ({
      url: `${BRAND.siteUrl}/occasions/${slug}`,
      lastModified,
      changeFrequency: "weekly" as const,
      priority: 0.65,
    })),
    ...recipientSlugs.map((slug) => ({
      url: `${BRAND.siteUrl}/recipients/${slug}`,
      lastModified,
      changeFrequency: "weekly" as const,
      priority: 0.65,
    })),
    ...pageSlugs
      .filter((slug) => !STATIC_ROUTES.includes(`/${slug}` as (typeof STATIC_ROUTES)[number]))
      .map((slug) => ({
        url: `${BRAND.siteUrl}/${slug}`,
        lastModified,
        changeFrequency: "monthly" as const,
        priority: 0.5,
      })),
    ...blogSlugs.map((slug) => ({
      url: `${BRAND.siteUrl}/blog/${slug}`,
      lastModified,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
  ];

  return [...staticEntries, ...dynamicEntries];
}
