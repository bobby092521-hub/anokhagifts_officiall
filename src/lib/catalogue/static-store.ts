import "server-only";

import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { buildPaginationMeta, type ProductSort } from "@/lib/pagination";
import type {
  CatalogueTaxonomyItem,
  ProductCardData,
  ProductDetailData,
  ProductListResult,
} from "@/features/catalogue/types";
import type { BannerData } from "@/features/content/types";
// Bundled fallback so Netlify Functions still have catalogue data if cwd paths differ.
import bundledCatalogue from "../../../data/catalogue.json";

type StaticProduct = {
  card: ProductCardData;
  detail: Omit<ProductDetailData, "related">;
  categorySlugs: string[];
  categoryIds: string[];
  occasionSlugs: string[];
  recipientSlugs: string[];
  collectionSlugs: string[];
  publishedAt: string | null;
  createdAt: string;
  basePrice: number;
  name: string;
  isFeatured: boolean;
  isPersonalizable: boolean;
};

type StaticCategory = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  parentId: string | null;
  parent: { id: string; name: string; slug: string } | null;
  children: Array<{ id: string; slug: string; name: string; sortOrder: number }>;
  sortOrder: number;
  taxonomy: CatalogueTaxonomyItem;
};

type StaticTaxonomy = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  sortOrder: number;
  taxonomy: CatalogueTaxonomyItem;
};

type StaticCollection = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  sortOrder: number;
};

export type StaticCatalogue = {
  exportedAt: string;
  productCount: number;
  products: StaticProduct[];
  categories: StaticCategory[];
  occasions: StaticTaxonomy[];
  recipients: StaticTaxonomy[];
  collections: StaticCollection[];
  banners: BannerData[];
  settings: Record<string, string>;
};

let cache: StaticCatalogue | null | undefined;

function catalogueCandidatePaths(): string[] {
  const cwd = process.cwd();
  const roots = [
    cwd,
    path.join(cwd, ".."),
    path.join(cwd, "../.."),
    path.join(cwd, "../../.."),
    // Netlify / OpenNext function roots
    process.env.LAMBDA_TASK_ROOT,
    process.env.NEXT_RUNTIME_PROJECT_DIR,
  ].filter((value): value is string => Boolean(value));

  const uniqueRoots = [...new Set(roots.map((root) => path.resolve(root)))];
  return uniqueRoots.map((root) => path.join(root, "data", "catalogue.json"));
}

export function preferStaticCatalogue(): boolean {
  const forced = process.env.CATALOGUE_SOURCE?.trim().toLowerCase();
  if (forced === "database") return false;
  if (forced === "static") return true;
  // Prefer the shipped JSON whenever it is available (Netlify has no MySQL).
  if (loadStaticCatalogue() != null) return true;
  return (
    process.env.NETLIFY === "true" ||
    process.env.CONTEXT === "production" ||
    process.env.CONTEXT === "deploy-preview" ||
    process.env.CONTEXT === "branch-deploy"
  );
}

export function loadStaticCatalogue(): StaticCatalogue | null {
  if (cache !== undefined) return cache;

  for (const file of catalogueCandidatePaths()) {
    if (!existsSync(file)) continue;
    try {
      cache = JSON.parse(readFileSync(file, "utf8")) as StaticCatalogue;
      return cache;
    } catch {
      // try next candidate
    }
  }

  cache = (bundledCatalogue as StaticCatalogue) ?? null;
  return cache;
}

function sortProducts(products: StaticProduct[], sort: ProductSort): StaticProduct[] {
  const copy = [...products];
  switch (sort) {
    case "newest":
      return copy.sort((a, b) => {
        const ap = a.publishedAt ?? a.createdAt;
        const bp = b.publishedAt ?? b.createdAt;
        return bp.localeCompare(ap) || a.name.localeCompare(b.name);
      });
    case "price-asc":
      return copy.sort((a, b) => a.basePrice - b.basePrice || a.name.localeCompare(b.name));
    case "price-desc":
      return copy.sort((a, b) => b.basePrice - a.basePrice || a.name.localeCompare(b.name));
    case "featured":
      return copy.sort((a, b) => {
        if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;
        const ap = a.publishedAt ?? a.createdAt;
        const bp = b.publishedAt ?? b.createdAt;
        return bp.localeCompare(ap) || a.name.localeCompare(b.name);
      });
    case "name-asc":
    default:
      return copy.sort((a, b) => a.name.localeCompare(b.name));
  }
}

function paginate(
  products: StaticProduct[],
  opts: { page: number; pageSize: number; sort: ProductSort },
): ProductListResult {
  const sorted = sortProducts(products, opts.sort);
  const meta = buildPaginationMeta(sorted.length, opts.page, opts.pageSize);
  const start = (meta.page - 1) * meta.pageSize;
  const slice = sorted.slice(start, start + meta.pageSize);
  return {
    items: slice.map((p) => p.card),
    total: meta.total,
    page: meta.page,
    pageSize: meta.pageSize,
    totalPages: meta.totalPages,
  };
}

export function staticListProducts(
  filter: (p: StaticProduct) => boolean,
  opts: { page: number; pageSize: number; sort: ProductSort },
): ProductListResult {
  const data = loadStaticCatalogue();
  if (!data) {
    return { items: [], total: 0, page: 1, pageSize: opts.pageSize, totalPages: 1 };
  }
  return paginate(data.products.filter(filter), opts);
}

export function staticFeaturedCategories(limit = 6): CatalogueTaxonomyItem[] {
  const data = loadStaticCatalogue();
  if (!data) return [];
  return data.categories
    .filter((c) => !c.parentId)
    .slice(0, limit)
    .map((c) => c.taxonomy);
}

export function staticOccasions(limit = 12): CatalogueTaxonomyItem[] {
  const data = loadStaticCatalogue();
  if (!data) return [];
  return data.occasions.slice(0, limit).map((o) => o.taxonomy);
}

export function staticRecipients(limit = 12): CatalogueTaxonomyItem[] {
  const data = loadStaticCatalogue();
  if (!data) return [];
  return data.recipients.slice(0, limit).map((r) => r.taxonomy);
}

export function staticGetCategoryBySlug(slug: string) {
  const data = loadStaticCatalogue();
  if (!data) return null;
  const category = data.categories.find((c) => c.slug === slug);
  if (!category) return null;
  return {
    id: category.id,
    name: category.name,
    slug: category.slug,
    description: category.description,
    imageUrl: category.imageUrl,
    seoTitle: category.seoTitle,
    seoDescription: category.seoDescription,
    parentId: category.parentId,
    parent: category.parent,
    children: category.children,
  };
}

export function staticGetOccasionBySlug(slug: string) {
  const data = loadStaticCatalogue();
  return data?.occasions.find((o) => o.slug === slug) ?? null;
}

export function staticGetRecipientBySlug(slug: string) {
  const data = loadStaticCatalogue();
  return data?.recipients.find((r) => r.slug === slug) ?? null;
}

export function staticGetCollectionBySlug(slug: string) {
  const data = loadStaticCatalogue();
  return data?.collections.find((c) => c.slug === slug) ?? null;
}

export function staticGetProductBySlug(slug: string): ProductDetailData | null {
  const data = loadStaticCatalogue();
  if (!data) return null;
  const product = data.products.find((p) => p.card.slug === slug);
  if (!product) return null;

  const related = data.products
    .filter(
      (p) =>
        p.card.id !== product.card.id &&
        p.categoryIds.some((id) => product.categoryIds.includes(id)),
    )
    .slice(0, 4)
    .map((p) => p.card);

  return { ...product.detail, related };
}

export function staticListingFilterOptions() {
  const data = loadStaticCatalogue();
  if (!data) return { categories: [], collections: [] };
  return {
    categories: data.categories.map((c) => ({ slug: c.slug, name: c.name })),
    collections: data.collections.map((c) => ({ slug: c.slug, name: c.name })),
  };
}

export function staticProductSlugs(): string[] {
  return loadStaticCatalogue()?.products.map((p) => p.card.slug) ?? [];
}

export function staticCategorySlugs(): string[] {
  return loadStaticCatalogue()?.categories.map((c) => c.slug) ?? [];
}

export function staticCollectionSlugs(): string[] {
  return loadStaticCatalogue()?.collections.map((c) => c.slug) ?? [];
}

export function staticBanners(limit = 5): BannerData[] {
  return (loadStaticCatalogue()?.banners ?? []).slice(0, limit);
}

export function staticSettings(): Record<string, string> {
  return loadStaticCatalogue()?.settings ?? {};
}

export function staticCategoryIdsForSlug(slug: string): string[] {
  const data = loadStaticCatalogue();
  if (!data) return [];
  const category = data.categories.find((c) => c.slug === slug);
  if (!category) return [];
  return [category.id, ...category.children.map((c) => c.id)];
}
