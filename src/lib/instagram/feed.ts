import "server-only";

import { prisma } from "@/lib/db/prisma";
import { getMediaStorage } from "@/lib/media/storage";

export const INSTAGRAM_FEED_CACHE_KEY = "instagram_feed_cache";
export const DEFAULT_INSTAGRAM_USERNAME = "anokhagifts";
export const DEFAULT_INSTAGRAM_PROFILE_URL =
  "https://www.instagram.com/anokhagifts/";

export type { InstagramFeedItem } from "@/features/content/types";
import type { InstagramFeedItem } from "@/features/content/types";

export type InstagramFeed = {
  username: string;
  profileUrl: string;
  updatedAt: string;
  items: InstagramFeedItem[];
  source: "graph" | "public" | "cache" | "empty";
};

type RawMedia = {
  id: string;
  permalink: string;
  imageUrl: string;
  caption?: string | null;
  mediaType?: string | null;
};

function emptyFeed(username: string, profileUrl: string): InstagramFeed {
  return {
    username,
    profileUrl,
    updatedAt: new Date(0).toISOString(),
    items: [],
    source: "empty",
  };
}

export function parseInstagramUsername(value?: string | null): string {
  const raw = (value ?? "").trim();
  if (!raw) return DEFAULT_INSTAGRAM_USERNAME;
  try {
    if (/^https?:\/\//i.test(raw)) {
      const url = new URL(raw);
      const part = url.pathname.split("/").filter(Boolean)[0] ?? "";
      return part.replace(/^@/, "") || DEFAULT_INSTAGRAM_USERNAME;
    }
  } catch {
    /* fall through */
  }
  return raw.replace(/^@/, "") || DEFAULT_INSTAGRAM_USERNAME;
}

export function profileUrlForUsername(username: string): string {
  return `https://www.instagram.com/${encodeURIComponent(username)}/`;
}

function parseCachedFeed(raw: string | null | undefined): InstagramFeed | null {
  if (!raw?.trim()) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<InstagramFeed>;
    if (!parsed || !Array.isArray(parsed.items)) return null;
    const username =
      typeof parsed.username === "string" && parsed.username
        ? parsed.username
        : DEFAULT_INSTAGRAM_USERNAME;
    return {
      username,
      profileUrl:
        typeof parsed.profileUrl === "string" && parsed.profileUrl
          ? parsed.profileUrl
          : profileUrlForUsername(username),
      updatedAt:
        typeof parsed.updatedAt === "string"
          ? parsed.updatedAt
          : new Date(0).toISOString(),
      items: parsed.items
        .filter(
          (item): item is InstagramFeedItem =>
            !!item &&
            typeof item.id === "string" &&
            typeof item.permalink === "string" &&
            typeof item.imageUrl === "string",
        )
        .slice(0, 12),
      source: "cache",
    };
  } catch {
    return null;
  }
}

async function readFeedCache(): Promise<InstagramFeed | null> {
  try {
    const row = await prisma.siteSetting.findUnique({
      where: { key: INSTAGRAM_FEED_CACHE_KEY },
      select: { value: true },
    });
    return parseCachedFeed(row?.value);
  } catch {
    return null;
  }
}

async function writeFeedCache(feed: InstagramFeed): Promise<void> {
  const value = JSON.stringify({
    username: feed.username,
    profileUrl: feed.profileUrl,
    updatedAt: feed.updatedAt,
    items: feed.items,
  });
  try {
    await prisma.siteSetting.upsert({
      where: { key: INSTAGRAM_FEED_CACHE_KEY },
      create: {
        key: INSTAGRAM_FEED_CACHE_KEY,
        value,
        valueType: "JSON",
        groupName: "social",
        isPublic: false,
        description: "Cached Instagram gallery posts for the homepage.",
      },
      update: {
        value,
        valueType: "JSON",
        groupName: "social",
        isPublic: false,
        description: "Cached Instagram gallery posts for the homepage.",
      },
    });
  } catch {
    // Ignore cache writes when the database is unavailable (e.g. Netlify static mode).
  }
}

async function downloadToLocalMedia(
  imageUrl: string,
  id: string,
): Promise<string | null> {
  try {
    const res = await fetch(imageUrl, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; AnokhaGiftBot/1.0; +https://anokhagift.com)",
        Accept: "image/avif,image/webp,image/apng,image/*,*/*;q=0.8",
        Referer: "https://www.instagram.com/",
      },
      signal: AbortSignal.timeout(25_000),
      next: { revalidate: 0 },
    });
    if (!res.ok) return null;
    const contentType = (res.headers.get("content-type") ?? "image/jpeg")
      .split(";")[0]
      .trim()
      .toLowerCase();
    const mime =
      contentType === "image/png" || contentType === "image/webp"
        ? contentType
        : "image/jpeg";
    const buffer = Buffer.from(await res.arrayBuffer());
    if (buffer.length < 500) return null;
    const stored = await getMediaStorage().save({
      buffer,
      mimeType: mime,
      originalName: `ig-${id}`,
      folder: "instagram",
    });
    return stored.publicUrl;
  } catch (err) {
    console.error("[instagram] image download failed", id, err);
    return null;
  }
}

async function localizeItems(items: RawMedia[]): Promise<InstagramFeedItem[]> {
  const out: InstagramFeedItem[] = [];
  for (const item of items.slice(0, 12)) {
    const local =
      item.imageUrl.startsWith("/")
        ? item.imageUrl
        : await downloadToLocalMedia(item.imageUrl, item.id);
    if (!local) continue;
    out.push({
      id: item.id,
      permalink: item.permalink,
      imageUrl: local,
      caption: item.caption ?? null,
      mediaType: item.mediaType ?? null,
    });
  }
  return out;
}

async function fetchViaGraphApi(limit: number): Promise<RawMedia[] | null> {
  const token = process.env.INSTAGRAM_ACCESS_TOKEN?.trim();
  if (!token) return null;

  const accountId = process.env.INSTAGRAM_USER_ID?.trim() || "me";
  const host = process.env.INSTAGRAM_GRAPH_HOST?.trim() || "graph.instagram.com";
  const fields = [
    "id",
    "caption",
    "media_type",
    "media_url",
    "thumbnail_url",
    "permalink",
    "timestamp",
  ].join(",");
  const url = new URL(`https://${host}/${accountId}/media`);
  url.searchParams.set("fields", fields);
  url.searchParams.set("limit", String(Math.min(Math.max(limit, 1), 12)));
  url.searchParams.set("access_token", token);

  const res = await fetch(url, {
    signal: AbortSignal.timeout(20_000),
    next: { revalidate: 0 },
  });
  if (!res.ok) {
    console.error("[instagram] Graph API failed", res.status);
    return null;
  }
  const json = (await res.json()) as {
    data?: Array<{
      id?: string;
      caption?: string;
      media_type?: string;
      media_url?: string;
      thumbnail_url?: string;
      permalink?: string;
    }>;
    error?: { message?: string };
  };
  if (json.error || !Array.isArray(json.data)) {
    console.error("[instagram] Graph API error", json.error?.message);
    return null;
  }

  return json.data
    .map((row): RawMedia | null => {
      const imageUrl = row.thumbnail_url || row.media_url;
      if (!row.id || !row.permalink || !imageUrl) return null;
      return {
        id: row.id,
        permalink: row.permalink,
        imageUrl,
        caption: row.caption ?? null,
        mediaType: row.media_type ?? null,
      };
    })
    .filter((row): row is RawMedia => row !== null);
}

async function fetchViaPublicProfile(
  username: string,
  limit: number,
): Promise<RawMedia[] | null> {
  const ua =
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1";
  const endpoints = [
    `https://www.instagram.com/api/v1/users/web_profile_info/?username=${encodeURIComponent(username)}`,
    `https://i.instagram.com/api/v1/users/web_profile_info/?username=${encodeURIComponent(username)}`,
  ];

  for (const endpoint of endpoints) {
    try {
      const res = await fetch(endpoint, {
        headers: {
          "User-Agent": ua,
          "X-IG-App-ID": "936619743392459",
          Accept: "*/*",
          Referer: `https://www.instagram.com/${username}/`,
        },
        signal: AbortSignal.timeout(20_000),
        next: { revalidate: 0 },
      });
      if (!res.ok) {
        console.warn("[instagram] public profile status", res.status, endpoint);
        continue;
      }
      const data = (await res.json()) as {
        data?: {
          user?: {
            edge_owner_to_timeline_media?: {
              edges?: Array<{
                node?: {
                  id?: string;
                  shortcode?: string;
                  display_url?: string;
                  thumbnail_src?: string;
                  is_video?: boolean;
                  edge_media_to_caption?: {
                    edges?: Array<{ node?: { text?: string } }>;
                  };
                };
              }>;
            };
          };
        };
      };
      const edges =
        data.data?.user?.edge_owner_to_timeline_media?.edges ?? [];
      const items = edges
        .map((edge): RawMedia | null => {
          const node = edge.node;
          if (!node?.id || !node.shortcode) return null;
          const imageUrl = node.display_url || node.thumbnail_src;
          if (!imageUrl) return null;
          const caption =
            node.edge_media_to_caption?.edges?.[0]?.node?.text ?? null;
          return {
            id: node.id,
            permalink: `https://www.instagram.com/p/${node.shortcode}/`,
            imageUrl,
            caption,
            mediaType: node.is_video ? "VIDEO" : "IMAGE",
          };
        })
        .filter((row): row is RawMedia => row !== null)
        .slice(0, limit);
      if (items.length > 0) return items;
    } catch (err) {
      console.warn("[instagram] public profile fetch failed", endpoint, err);
    }
  }
  return null;
}

/**
 * Sync latest posts into local media + SiteSetting cache.
 * Prefer Graph API when INSTAGRAM_ACCESS_TOKEN is set; otherwise try public profile.
 */
export async function syncInstagramFeed(opts: {
  username?: string;
  limit?: number;
} = {}): Promise<InstagramFeed> {
  const username = parseInstagramUsername(opts.username);
  const profileUrl = profileUrlForUsername(username);
  const limit = opts.limit ?? 6;

  let raw: RawMedia[] | null = null;
  let source: InstagramFeed["source"] = "empty";

  raw = await fetchViaGraphApi(limit);
  if (raw?.length) source = "graph";

  if (!raw?.length) {
    raw = await fetchViaPublicProfile(username, limit);
    if (raw?.length) source = "public";
  }

  if (!raw?.length) {
    const cached = await readFeedCache();
    if (cached?.items.length) return cached;
    return feedFromCatalogue({ username, profileUrl, limit });
  }

  const items = await localizeItems(raw);
  if (items.length === 0) {
    const cached = await readFeedCache();
    if (cached?.items.length) return cached;
    return feedFromCatalogue({ username, profileUrl, limit });
  }

  const feed: InstagramFeed = {
    username,
    profileUrl,
    updatedAt: new Date().toISOString(),
    items,
    source,
  };
  await writeFeedCache(feed);
  return feed;
}

/**
 * Seed/overwrite cache with pre-fetched remote media (used by deploy bootstrap).
 */
export async function seedInstagramFeed(input: {
  username: string;
  items: RawMedia[];
}): Promise<InstagramFeed> {
  const username = parseInstagramUsername(input.username);
  const profileUrl = profileUrlForUsername(username);
  const items = await localizeItems(input.items);
  const feed: InstagramFeed = {
    username,
    profileUrl,
    updatedAt: new Date().toISOString(),
    items,
    source: items.length ? "public" : "empty",
  };
  if (items.length) await writeFeedCache(feed);
  return feed;
}

export async function getInstagramFeed(opts: {
  username?: string;
  limit?: number;
  refreshIfStaleHours?: number;
} = {}): Promise<InstagramFeed> {
  const username = parseInstagramUsername(opts.username);
  const profileUrl = profileUrlForUsername(username);
  const limit = opts.limit ?? 6;
  const staleHours = opts.refreshIfStaleHours ?? 12;

  const cached = await readFeedCache();
  const hasItems = (cached?.items.length ?? 0) > 0;
  const ageMs = cached
    ? Date.now() - new Date(cached.updatedAt).getTime()
    : Number.POSITIVE_INFINITY;
  const isStale = ageMs > staleHours * 60 * 60 * 1000;

  if (hasItems && !isStale) {
    return {
      ...cached!,
      items: cached!.items.slice(0, limit),
      source: "cache",
    };
  }

  // Refresh in the background path only when cache is empty/stale.
  // Prefer returning fresh sync; on failure keep previous cache.
  try {
    const synced = await syncInstagramFeed({ username, limit });
    if (synced.items.length > 0) {
      return { ...synced, items: synced.items.slice(0, limit) };
    }
  } catch (err) {
    console.error("[instagram] sync failed", err);
  }

  if (cached?.items.length) {
    return {
      ...cached,
      items: cached.items.slice(0, limit),
      source: "cache",
    };
  }

  // Instagram Graph/public APIs are often unavailable locally — seed a
  // catalogue-backed gallery so the homepage still matches the designed layout.
  const fallback = await feedFromCatalogue({ username, profileUrl, limit });
  if (fallback.items.length > 0) {
    await writeFeedCache(fallback);
    return fallback;
  }

  return emptyFeed(username, profileUrl);
}

/**
 * Curated square gallery from live catalogue images when Instagram APIs
 * cannot be reached. Posts still deep-link to the brand Instagram profile.
 */
async function feedFromCatalogue(opts: {
  username: string;
  profileUrl: string;
  limit: number;
}): Promise<InstagramFeed> {
  const { username, profileUrl, limit } = opts;
  const imageWhere = {
    mediaType: "IMAGE" as const,
    NOT: [{ url: { contains: "/placeholders/" } }, { url: { endsWith: ".svg" } }],
  };

  const preferredNames = [
    "Birthday Photo Frame",
    "Anniversary Photo Frame",
    "Wedding Photo Frame",
    "Baby Photo Frame",
    "Chit-Chat Book",
    "Customized Magic Photo Mug",
    "LED Photo Frame",
    "Gift Hamper",
  ];

  const products: Array<{
    id: string;
    name: string;
    media: Array<{ url: string }>;
  }> = [];

  for (const name of preferredNames) {
    if (products.length >= limit) break;
    const product = await prisma.product.findFirst({
      where: {
        status: "ACTIVE",
        deletedAt: null,
        publishedAt: { not: null, lte: new Date() },
        name,
        media: { some: imageWhere },
        id: { notIn: products.map((p) => p.id) },
      },
      include: {
        media: {
          where: imageWhere,
          orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }],
          take: 1,
        },
      },
      orderBy: [{ isFeatured: "desc" }, { publishedAt: "desc" }],
    });
    if (product) products.push(product);
  }

  if (products.length < limit) {
    const more = await prisma.product.findMany({
      where: {
        status: "ACTIVE",
        deletedAt: null,
        publishedAt: { not: null, lte: new Date() },
        media: { some: imageWhere },
        id: { notIn: products.map((p) => p.id) },
      },
      include: {
        media: {
          where: imageWhere,
          orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }],
          take: 1,
        },
      },
      orderBy: [{ isFeatured: "desc" }, { publishedAt: "desc" }],
      take: limit - products.length,
    });
    products.push(...more);
  }

  const items: InstagramFeedItem[] = products
    .map((product): InstagramFeedItem | null => {
      const imageUrl = product.media[0]?.url;
      if (!imageUrl) return null;
      return {
        id: `catalogue-${product.id}`,
        permalink: profileUrl,
        imageUrl,
        caption: product.name,
        mediaType: "IMAGE",
      };
    })
    .filter((row): row is InstagramFeedItem => row !== null)
    .slice(0, limit);

  return {
    username,
    profileUrl,
    updatedAt: new Date().toISOString(),
    items,
    source: items.length ? "cache" : "empty",
  };
}
