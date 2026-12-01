import "server-only";

import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import {
  buildPaginationMeta,
  DEFAULT_PAGE_SIZE,
} from "@/lib/pagination";
import {
  preferStaticCatalogue,
  staticBanners,
  staticSettings,
} from "@/lib/catalogue/static-store";
import {
  LEGAL_CMS_PAGES,
  loadLegalCmsPageContent,
} from "@/content/legalCmsPages";
import { DEFAULT_SUPPORT_SETTINGS } from "@/lib/brand";

function withSupportDefaults(settings: Record<string, string>): Record<string, string> {
  return {
    ...settings,
    ...DEFAULT_SUPPORT_SETTINGS,
  };
}

export type ContentPageData = {
  id: string;
  title: string;
  slug: string;
  content: string;
  seoTitle: string | null;
  seoDescription: string | null;
  publishedAt: Date | null;
  updatedAt: Date;
};

const LEGAL_EFFECTIVE_AT = new Date("2026-09-18T00:00:00+05:30");

function getStaticLegalPage(slug: string): ContentPageData | null {
  const def = LEGAL_CMS_PAGES.find((page) => page.slug === slug);
  if (!def) return null;
  try {
    return {
      id: `static-${def.slug}`,
      title: def.title,
      slug: def.slug,
      content: loadLegalCmsPageContent(def.contentFile),
      seoTitle: def.seoTitle,
      seoDescription: def.seoDescription,
      publishedAt: LEGAL_EFFECTIVE_AT,
      updatedAt: LEGAL_EFFECTIVE_AT,
    };
  } catch {
    return null;
  }
}

export type BlogCardData = {
  id: string;
  title: string;
  slug: string;
  href: string;
  excerpt: string | null;
  featuredImage: string;
  publishedAt: Date | null;
  authorName: string | null;
};

export type { BannerData } from "@/features/content/types";
import type { BannerData } from "@/features/content/types";

function publishedPageWhere(slug?: string) {
  return {
    status: "PUBLISHED" as const,
    publishedAt: { not: null, lte: new Date() },
    ...(slug ? { slug } : {}),
  };
}

export async function getPublishedPageBySlug(
  slug: string,
): Promise<ContentPageData | null> {
  if (preferStaticCatalogue()) return getStaticLegalPage(slug);
  try {
    const page = await prisma.page.findFirst({
      where: publishedPageWhere(slug),
    });
    if (!page) return getStaticLegalPage(slug);
    return {
      id: page.id,
      title: page.title,
      slug: page.slug,
      content: page.content,
      seoTitle: page.seoTitle,
      seoDescription: page.seoDescription,
      publishedAt: page.publishedAt,
      updatedAt: page.updatedAt,
    };
  } catch {
    return getStaticLegalPage(slug);
  }
}

export async function getActiveBanners(limit = 5): Promise<BannerData[]> {
  if (preferStaticCatalogue()) return staticBanners(limit);
  const now = new Date();
  const rows = await prisma.banner.findMany({
    where: {
      status: "PUBLISHED",
      OR: [{ startsAt: null }, { startsAt: { lte: now } }],
      AND: [{ OR: [{ endsAt: null }, { endsAt: { gte: now } }] }],
    },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    take: limit,
  });
  return rows.map((b) => ({
    id: b.id,
    title: b.title,
    subtitle: b.subtitle,
    desktopImageUrl: b.desktopImageUrl,
    mobileImageUrl: b.mobileImageUrl,
    ctaLabel: b.ctaLabel,
    ctaUrl: b.ctaUrl,
    sortOrder: b.sortOrder,
  }));
}

export async function getPublicSiteSettings(): Promise<Record<string, string>> {
  if (preferStaticCatalogue()) return withSupportDefaults(staticSettings());
  try {
    const rows = await prisma.siteSetting.findMany({
      where: { isPublic: true },
      select: { key: true, value: true },
    });
    return withSupportDefaults(
      Object.fromEntries(rows.map((r) => [r.key, r.value])),
    );
  } catch {
    return withSupportDefaults({});
  }
}

export async function getPublishedBlogPosts(opts: {
  page?: number;
  pageSize?: number;
} = {}) {
  const page = opts.page ?? 1;
  const pageSize = opts.pageSize ?? DEFAULT_PAGE_SIZE;
  if (preferStaticCatalogue()) {
    return {
      items: [] as BlogCardData[],
      total: 0,
      page: 1,
      pageSize,
      totalPages: 1,
    };
  }
  try {
    const where = {
      status: "PUBLISHED" as const,
      publishedAt: { not: null, lte: new Date() },
    };
    const [total, rows] = await Promise.all([
      prisma.blogPost.count({ where }),
      prisma.blogPost.findMany({
        where,
        include: {
          author: { select: { firstName: true, lastName: true } },
        },
        orderBy: { publishedAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
    ]);
    const meta = buildPaginationMeta(total, page, pageSize);
    return {
      items: rows.map(
        (post): BlogCardData => ({
          id: post.id,
          title: post.title,
          slug: post.slug,
          href: `/blog/${post.slug}`,
          excerpt: post.excerpt,
          featuredImage: post.featuredImage?.trim() || "",
          publishedAt: post.publishedAt,
          authorName: post.author
            ? `${post.author.firstName} ${post.author.lastName}`.trim()
            : "Anokha Gift",
        }),
      ),
      ...meta,
    };
  } catch {
    return {
      items: [] as BlogCardData[],
      total: 0,
      page: 1,
      pageSize,
      totalPages: 1,
    };
  }
}

export async function getBlogPostBySlug(slug: string) {
  const post = await prisma.blogPost.findFirst({
    where: {
      slug,
      status: "PUBLISHED",
      publishedAt: { not: null, lte: new Date() },
    },
    include: {
      author: { select: { firstName: true, lastName: true } },
    },
  });
  if (!post) return null;
  return {
    id: post.id,
    title: post.title,
    slug: post.slug,
    excerpt: post.excerpt,
    content: post.content,
    featuredImage: post.featuredImage?.trim() || null,
    publishedAt: post.publishedAt,
    updatedAt: post.updatedAt,
    seoTitle: post.seoTitle,
    seoDescription: post.seoDescription,
    authorName: post.author
      ? `${post.author.firstName} ${post.author.lastName}`.trim()
      : "Anokha Gift",
  };
}

export async function getPublishedPageSlugs(): Promise<string[]> {
  const rows = await prisma.page.findMany({
    where: publishedPageWhere(),
    select: { slug: true },
  });
  return rows.map((r) => r.slug);
}

export async function getPublishedBlogSlugs(): Promise<string[]> {
  const rows = await prisma.blogPost.findMany({
    where: {
      status: "PUBLISHED",
      publishedAt: { not: null, lte: new Date() },
    },
    select: { slug: true },
    take: 2000,
  });
  return rows.map((r) => r.slug);
}

/** Admin read-only listings — storefront-public fields only */
export type AdminProductListFilters = {
  page?: number;
  pageSize?: number;
  name?: string;
  code?: string;
  categoryId?: string;
  collectionId?: string;
};

export async function adminListProducts(filters: AdminProductListFilters = {}) {
  const page = Math.max(1, filters.page ?? 1);
  const pageSize = Math.min(200, Math.max(1, filters.pageSize ?? 20));
  const name = filters.name?.trim();
  const code = filters.code?.trim();
  const categoryId = filters.categoryId?.trim();
  const collectionId = filters.collectionId?.trim();

  const where: Prisma.ProductWhereInput = {
    deletedAt: null,
    ...(name ? { name: { contains: name } } : {}),
    ...(code ? { publicCode: { contains: code } } : {}),
    ...(categoryId
      ? { categories: { some: { categoryId } } }
      : {}),
    ...(collectionId
      ? { collections: { some: { collectionId } } }
      : {}),
  };

  const [total, items] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      select: {
        id: true,
        name: true,
        slug: true,
        publicCode: true,
        status: true,
        basePrice: true,
        publishedAt: true,
        isPersonalizable: true,
        categories: {
          take: 1,
          select: { category: { select: { name: true } } },
        },
      },
      orderBy: { updatedAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  return {
    items: items.map((item) => ({
      id: item.id,
      name: item.name,
      slug: item.slug,
      publicCode: item.publicCode,
      status: item.status,
      basePrice: item.basePrice,
      publishedAt: item.publishedAt,
      isPersonalizable: item.isPersonalizable,
      categoryName: item.categories[0]?.category.name ?? null,
    })),
    ...buildPaginationMeta(total, page, pageSize),
  };
}

export async function adminListCategories(page = 1, pageSize = 50) {
  const where = { deletedAt: null };
  const [total, items] = await Promise.all([
    prisma.category.count({ where }),
    prisma.category.findMany({
      where,
      select: {
        id: true,
        name: true,
        slug: true,
        status: true,
        sortOrder: true,
      },
      orderBy: { sortOrder: "asc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);
  return { items, ...buildPaginationMeta(total, page, pageSize) };
}

export async function adminListCollectionsForSelect() {
  return prisma.collection.findMany({
    where: { deletedAt: null },
    select: { id: true, name: true, slug: true },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    take: 500,
  });
}

export async function adminListCategoriesForSelect() {
  return prisma.category.findMany({
    where: { deletedAt: null },
    select: { id: true, name: true, slug: true },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    take: 500,
  });
}

export async function adminListPages(page = 1, pageSize = 50) {
  const [total, items] = await Promise.all([
    prisma.page.count(),
    prisma.page.findMany({
      select: {
        id: true,
        title: true,
        slug: true,
        status: true,
        publishedAt: true,
        updatedAt: true,
      },
      orderBy: { updatedAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);
  return { items, ...buildPaginationMeta(total, page, pageSize) };
}

export async function adminListBlogPosts(page = 1, pageSize = 50) {
  const [total, items] = await Promise.all([
    prisma.blogPost.count(),
    prisma.blogPost.findMany({
      select: {
        id: true,
        title: true,
        slug: true,
        status: true,
        publishedAt: true,
        updatedAt: true,
      },
      orderBy: { updatedAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);
  return { items, ...buildPaginationMeta(total, page, pageSize) };
}
