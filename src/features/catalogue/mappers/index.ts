import { formatINR } from "@/lib/utils";
import { decimalToString } from "@/lib/money";
import type { MoneyDisplay, ProductCardData, CatalogueTaxonomyItem } from "@/features/catalogue/types";

const PLACEHOLDER_PRODUCT = "/placeholders/product-1.svg";

export function toMoney(value: unknown): MoneyDisplay {
  const amount = decimalToString(value as { toFixed?: (d: number) => string }) ?? "0.00";
  const numeric = Number.parseFloat(amount);
  return {
    amount,
    formatted: formatINR(Number.isFinite(numeric) ? numeric : 0),
  };
}

export function discountPercent(
  price: unknown,
  compareAt: unknown,
): number | null {
  const p = Number.parseFloat(decimalToString(price as never) ?? "0");
  const c = Number.parseFloat(decimalToString(compareAt as never) ?? "0");
  if (!Number.isFinite(p) || !Number.isFinite(c) || c <= p || c <= 0) return null;
  return Math.round(((c - p) / c) * 100);
}

type ProductRow = {
  id: string;
  name: string;
  slug: string;
  publicCode: string;
  basePrice: unknown;
  compareAtPrice: unknown | null;
  isPersonalizable: boolean;
  isMadeToOrder: boolean;
  media?: Array<{ url: string; altText: string | null; isPrimary: boolean }>;
  categories?: Array<{ category: { name: string } }>;
  collections?: Array<{ collection: { slug: string } }>;
  variants?: Array<{ id: string }>;
};

export function mapProductCard(product: ProductRow): ProductCardData {
  const primary =
    product.media?.find((m) => m.isPrimary)?.url ??
    product.media?.[0]?.url ??
    PLACEHOLDER_PRODUCT;
  const collectionSlugs = new Set(
    (product.collections ?? []).map((c) => c.collection.slug),
  );
  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    publicCode: product.publicCode,
    href: `/products/${product.slug}`,
    imageUrl: primary,
    imageAlt: `${product.name} product image`,
    price: toMoney(product.basePrice),
    compareAtPrice: product.compareAtPrice
      ? toMoney(product.compareAtPrice)
      : null,
    discountPercent: discountPercent(product.basePrice, product.compareAtPrice),
    isPersonalizable: product.isPersonalizable,
    isMadeToOrder: product.isMadeToOrder,
    isBestseller: collectionSlugs.has("best-sellers"),
    isNewArrival: collectionSlugs.has("new-arrivals"),
    categoryName: product.categories?.[0]?.category.name ?? null,
    variantCount: product.variants?.length ?? 0,
  };
}

export function mapTaxonomyItem(
  item: {
    id: string;
    name: string;
    slug: string;
    description?: string | null;
    imageUrl?: string | null;
  },
  basePath: string,
  fallbackImage: string,
): CatalogueTaxonomyItem {
  return {
    id: item.id,
    name: item.name,
    slug: item.slug,
    href: `${basePath}/${item.slug}`,
    description: item.description ?? null,
    imageUrl: item.imageUrl || fallbackImage,
  };
}
