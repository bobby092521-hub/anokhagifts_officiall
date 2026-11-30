import "server-only";

import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import {
  buildPaginationMeta,
  type ProductSort,
  DEFAULT_PAGE_SIZE,
} from "@/lib/pagination";
import { mapProductCard, mapTaxonomyItem, toMoney, discountPercent } from "@/features/catalogue/mappers";
import type {
  CatalogueTaxonomyItem,
  ProductCardData,
  ProductDetailData,
  ProductListResult,
} from "@/features/catalogue/types";
import {
  preferStaticCatalogue,
  staticCategoryIdsForSlug,
  staticCategorySlugs,
  staticCollectionSlugs,
  staticFeaturedCategories,
  staticGetCategoryBySlug,
  staticGetCollectionBySlug,
  staticGetOccasionBySlug,
  staticGetProductBySlug,
  staticGetRecipientBySlug,
  staticListProducts,
  staticListingFilterOptions,
  staticOccasions,
  staticProductSlugs,
  staticRecipients,
} from "@/lib/catalogue/static-store";

const productCardInclude = {
  media: {
    where: { mediaType: "IMAGE" as const },
    orderBy: [{ isPrimary: "desc" as const }, { sortOrder: "asc" as const }],
    take: 2,
    select: { url: true, altText: true, isPrimary: true },
  },
  categories: {
    take: 1,
    include: { category: { select: { name: true } } },
  },
  collections: {
    include: { collection: { select: { slug: true } } },
  },
  variants: {
    where: { isActive: true },
    select: { id: true },
  },
} satisfies Prisma.ProductInclude;

/** Only catalogue products that have a real (non-placeholder) image. */
const hasRealProductImage: Prisma.ProductWhereInput = {
  media: {
    some: {
      mediaType: "IMAGE",
      NOT: [{ url: { contains: "/placeholders/" } }, { url: { endsWith: ".svg" } }],
    },
  },
};

function publishedProductWhere(
  extra: Prisma.ProductWhereInput = {},
): Prisma.ProductWhereInput {
  return {
    status: "ACTIVE",
    deletedAt: null,
    publishedAt: { not: null, lte: new Date() },
    AND: [hasRealProductImage, extra],
  };
}

function orderByForSort(
  sort: ProductSort,
): Prisma.ProductOrderByWithRelationInput[] {
  switch (sort) {
    case "newest":
      return [{ publishedAt: "desc" }, { createdAt: "desc" }];
    case "price-asc":
      return [{ basePrice: "asc" }, { name: "asc" }];
    case "price-desc":
      return [{ basePrice: "desc" }, { name: "asc" }];
    case "featured":
      return [{ isFeatured: "desc" }, { publishedAt: "desc" }, { name: "asc" }];
    case "name-asc":
    default:
      return [{ name: "asc" }, { publishedAt: "asc" }];
  }
}

async function listProducts(
  where: Prisma.ProductWhereInput,
  opts: { page: number; pageSize: number; sort: ProductSort },
  staticFilter?: (product: {
    categorySlugs: string[];
    categoryIds: string[];
    occasionSlugs: string[];
    recipientSlugs: string[];
    collectionSlugs: string[];
    isPersonalizable: boolean;
    card: ProductCardData;
    detail: { shortDescription: string | null };
  }) => boolean,
): Promise<ProductListResult> {
  if (preferStaticCatalogue()) {
    return staticListProducts(staticFilter ?? (() => true), opts);
  }
  const whereClause = publishedProductWhere(where);
  const [total, rows] = await Promise.all([
    prisma.product.count({ where: whereClause }),
    prisma.product.findMany({
      where: whereClause,
      include: productCardInclude,
      orderBy: orderByForSort(opts.sort),
      skip: (opts.page - 1) * opts.pageSize,
      take: opts.pageSize,
    }),
  ]);
  const meta = buildPaginationMeta(total, opts.page, opts.pageSize);
  return {
    items: rows.map(mapProductCard),
    total: meta.total,
    page: meta.page,
    pageSize: meta.pageSize,
    totalPages: meta.totalPages,
  };
}

export async function getFeaturedCategories(limit = 6): Promise<CatalogueTaxonomyItem[]> {
  if (preferStaticCatalogue()) return staticFeaturedCategories(limit);
  const rows = await prisma.category.findMany({
    where: { status: "ACTIVE", deletedAt: null, parentId: null },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    take: limit,
  });
  return rows.map((row) =>
    mapTaxonomyItem(row, "/category", "/placeholders/category-frames.svg"),
  );
}

export async function getActiveOccasions(limit = 12): Promise<CatalogueTaxonomyItem[]> {
  if (preferStaticCatalogue()) return staticOccasions(limit);
  const rows = await prisma.occasion.findMany({
    where: { status: "ACTIVE" },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    take: limit,
  });
  return rows.map((row) =>
    mapTaxonomyItem(row, "/occasions", "/placeholders/occasion-birthday.svg"),
  );
}

export async function getActiveRecipients(limit = 12): Promise<CatalogueTaxonomyItem[]> {
  if (preferStaticCatalogue()) return staticRecipients(limit);
  const rows = await prisma.recipient.findMany({
    where: { status: "ACTIVE" },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    take: limit,
  });
  return rows.map((row) =>
    mapTaxonomyItem(row, "/recipients", "/placeholders/recipient-her.svg"),
  );
}

export async function getCollectionProducts(
  collectionSlug: string,
  opts: { page?: number; pageSize?: number; sort?: ProductSort; take?: number } = {},
): Promise<ProductListResult> {
  const page = opts.page ?? 1;
  const pageSize = opts.take ?? opts.pageSize ?? DEFAULT_PAGE_SIZE;
  const sort = opts.sort ?? "name-asc";
  return listProducts(
    { collections: { some: { collection: { slug: collectionSlug, status: "ACTIVE", deletedAt: null } } } },
    { page, pageSize, sort },
    (p) => p.collectionSlugs.includes(collectionSlug),
  );
}

export async function getBestsellers(limit = 8): Promise<ProductCardData[]> {
  const result = await getCollectionProducts("best-sellers", {
    page: 1,
    pageSize: limit,
    sort: "featured",
  });
  return result.items;
}

export async function getNewArrivals(limit = 8): Promise<ProductCardData[]> {
  const result = await getCollectionProducts("new-arrivals", {
    page: 1,
    pageSize: limit,
    sort: "newest",
  });
  return result.items;
}

export async function getShopProducts(opts: {
  page: number;
  pageSize: number;
  sort: ProductSort;
}): Promise<ProductListResult> {
  return listProducts({}, opts);
}

export async function getCategoryBySlug(slug: string) {
  if (preferStaticCatalogue()) return staticGetCategoryBySlug(slug);
  return prisma.category.findFirst({
    where: { slug, status: "ACTIVE", deletedAt: null },
    include: {
      parent: {
        select: { id: true, name: true, slug: true },
      },
      children: {
        where: { status: "ACTIVE", deletedAt: null },
        orderBy: { sortOrder: "asc" },
      },
    },
  });
}

export async function getCategoryProducts(
  categorySlug: string,
  opts: { page: number; pageSize: number; sort: ProductSort },
): Promise<ProductListResult> {
  if (preferStaticCatalogue()) {
    const categoryIds = staticCategoryIdsForSlug(categorySlug);
    return staticListProducts(
      (p) =>
        p.categorySlugs.includes(categorySlug) ||
        p.categoryIds.some((id) => categoryIds.includes(id)),
      opts,
    );
  }

  const category = await prisma.category.findFirst({
    where: { slug: categorySlug, status: "ACTIVE", deletedAt: null },
    select: {
      id: true,
      children: {
        where: { status: "ACTIVE", deletedAt: null },
        select: { id: true },
      },
    },
  });

  const categoryIds = category
    ? [category.id, ...category.children.map((child) => child.id)]
    : [];

  return listProducts(
    {
      categories: {
        some: {
          category: {
            OR: [
              { slug: categorySlug, status: "ACTIVE", deletedAt: null },
              ...(categoryIds.length
                ? [{ id: { in: categoryIds }, status: "ACTIVE" as const, deletedAt: null }]
                : []),
            ],
          },
        },
      },
    },
    opts,
  );
}

export async function getCollectionBySlug(slug: string) {
  if (preferStaticCatalogue()) return staticGetCollectionBySlug(slug);
  return prisma.collection.findFirst({
    where: { slug, status: "ACTIVE", deletedAt: null },
  });
}

export async function getOccasionBySlug(slug: string) {
  if (preferStaticCatalogue()) return staticGetOccasionBySlug(slug);
  return prisma.occasion.findFirst({ where: { slug, status: "ACTIVE" } });
}

export async function getOccasionProducts(
  slug: string,
  opts: {
    page: number;
    pageSize: number;
    sort: ProductSort;
    categorySlug?: string;
    collectionSlug?: string;
    personalizable?: boolean;
  },
): Promise<ProductListResult> {
  const where: Prisma.ProductWhereInput = {
    occasions: { some: { occasion: { slug, status: "ACTIVE" } } },
  };
  if (opts.categorySlug) {
    where.categories = {
      some: {
        category: { slug: opts.categorySlug, status: "ACTIVE", deletedAt: null },
      },
    };
  }
  if (opts.collectionSlug) {
    where.collections = {
      some: {
        collection: {
          slug: opts.collectionSlug,
          status: "ACTIVE",
          deletedAt: null,
        },
      },
    };
  }
  if (opts.personalizable) {
    where.isPersonalizable = true;
  }
  return listProducts(where, opts, (p) => {
    if (!p.occasionSlugs.includes(slug)) return false;
    if (opts.categorySlug && !p.categorySlugs.includes(opts.categorySlug)) return false;
    if (opts.collectionSlug && !p.collectionSlugs.includes(opts.collectionSlug)) return false;
    if (opts.personalizable && !p.isPersonalizable) return false;
    return true;
  });
}

export async function getListingFilterOptions() {
  if (preferStaticCatalogue()) return staticListingFilterOptions();
  const [categories, collections] = await Promise.all([
    prisma.category.findMany({
      where: { status: "ACTIVE", deletedAt: null },
      select: { slug: true, name: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      take: 100,
    }),
    prisma.collection.findMany({
      where: { status: "ACTIVE", deletedAt: null },
      select: { slug: true, name: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      take: 100,
    }),
  ]);
  return { categories, collections };
}

export async function getRecipientBySlug(slug: string) {
  if (preferStaticCatalogue()) return staticGetRecipientBySlug(slug);
  return prisma.recipient.findFirst({ where: { slug, status: "ACTIVE" } });
}

export async function getRecipientProducts(
  slug: string,
  opts: { page: number; pageSize: number; sort: ProductSort },
): Promise<ProductListResult> {
  return listProducts(
    { recipients: { some: { recipient: { slug, status: "ACTIVE" } } } },
    opts,
    (p) => p.recipientSlugs.includes(slug),
  );
}

export async function getPersonalizedProducts(opts: {
  page: number;
  pageSize: number;
  sort: ProductSort;
}): Promise<ProductListResult> {
  return listProducts({ isPersonalizable: true }, opts, (p) => p.isPersonalizable);
}

export async function getProductBySlug(
  slug: string,
): Promise<ProductDetailData | null> {
  if (preferStaticCatalogue()) return staticGetProductBySlug(slug);
  const product = await prisma.product.findFirst({
    where: publishedProductWhere({ slug }),
    include: {
      media: {
        orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }],
      },
      variants: {
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
      },
      categories: {
        include: { category: true },
      },
    },
  });
  if (!product) return null;

  const relatedRows = await prisma.product.findMany({
    where: publishedProductWhere({
      id: { not: product.id },
      categories: {
        some: {
          categoryId: {
            in: product.categories.map((c) => c.categoryId),
          },
        },
      },
    }),
    include: productCardInclude,
    take: 4,
    orderBy: [{ isFeatured: "desc" }, { publishedAt: "desc" }],
  });

  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    publicCode: product.publicCode,
    shortDescription: product.shortDescription,
    description: product.description,
    price: toMoney(product.basePrice),
    compareAtPrice: product.compareAtPrice
      ? toMoney(product.compareAtPrice)
      : null,
    discountPercent: discountPercent(product.basePrice, product.compareAtPrice),
    isPersonalizable: product.isPersonalizable,
    isMadeToOrder: product.isMadeToOrder,
    isFeatured: product.isFeatured,
    taxPercentage: decimalSafe(product.taxPercentage),
    hsnCode: product.hsnCode,
    seoTitle: product.seoTitle,
    seoDescription: product.seoDescription,
    media: product.media.map((m) => ({
      id: m.id,
      url: m.url,
      altText: m.altText,
      isPrimary: m.isPrimary,
    })),
    variants: product.variants.map((v) => ({
      id: v.id,
      sku: v.sku,
      name: v.name,
      size: v.size,
      colour: v.colour,
      material: v.material,
      orientation: v.orientation,
      finish: v.finish,
      price: toMoney(v.price),
      compareAtPrice: v.compareAtPrice ? toMoney(v.compareAtPrice) : null,
      isActive: v.isActive,
    })),
    categories: product.categories.map((c) =>
      mapTaxonomyItem(c.category, "/category", "/placeholders/category-frames.svg"),
    ),
    related: relatedRows.map(mapProductCard),
  };
}

function decimalSafe(value: unknown): string {
  return toMoney(value).amount;
}

export async function searchProducts(
  query: string,
  opts: { page: number; pageSize: number },
): Promise<ProductListResult> {
  const q = query.trim().slice(0, 80);
  if (q.length < 2) {
    return {
      items: [],
      total: 0,
      page: 1,
      pageSize: opts.pageSize,
      totalPages: 1,
    };
  }
  const needle = q.toLowerCase();
  return listProducts(
    {
      OR: [
        { name: { contains: q } },
        { publicCode: { contains: q } },
        { shortDescription: { contains: q } },
        { variants: { some: { sku: { contains: q } } } },
        {
          categories: {
            some: { category: { name: { contains: q }, status: "ACTIVE" } },
          },
        },
      ],
    },
    { ...opts, sort: "featured" },
    (p) => {
      const haystack = [
        p.card.name,
        p.card.publicCode,
        p.card.categoryName ?? "",
        p.detail?.shortDescription ?? "",
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(needle);
    },
  );
}

export async function getHomepageCatalogue() {
  const [categories, occasions, recipients, bestsellers, newArrivals] =
    await Promise.all([
      getFeaturedCategories(7),
      getActiveOccasions(6),
      getActiveRecipients(6),
      getBestsellers(8),
      getNewArrivals(8),
    ]);
  return { categories, occasions, recipients, bestsellers, newArrivals };
}

export async function getPublishedProductSlugs(): Promise<string[]> {
  if (preferStaticCatalogue()) return staticProductSlugs();
  const rows = await prisma.product.findMany({
    where: publishedProductWhere(),
    select: { slug: true },
    take: 5000,
  });
  return rows.map((r) => r.slug);
}

export async function getPublishedCategorySlugs(): Promise<string[]> {
  if (preferStaticCatalogue()) return staticCategorySlugs();
  const rows = await prisma.category.findMany({
    where: { status: "ACTIVE", deletedAt: null },
    select: { slug: true },
  });
  return rows.map((r) => r.slug);
}

export async function getPublishedCollectionSlugs(): Promise<string[]> {
  if (preferStaticCatalogue()) return staticCollectionSlugs();
  const rows = await prisma.collection.findMany({
    where: { status: "ACTIVE", deletedAt: null },
    select: { slug: true },
  });
  return rows.map((r) => r.slug);
}
