import type { ProductCardData } from "@/features/catalogue/types";
import { BEST_SELLERS, CATEGORIES } from "@/lib/mock-data";

export const STYLE_GUIDE_PRODUCTS: ProductCardData[] = BEST_SELLERS.slice(0, 2).map((p) => ({
  id: p.id,
  name: p.name,
  slug: p.slug,
  publicCode: p.slug.toUpperCase(),
  href: `/products/${p.slug}`,
  imageUrl: p.image,
  imageAlt: p.name,
  price: { amount: String(p.price), formatted: `₹${p.price.toLocaleString("en-IN")}` },
  compareAtPrice: p.originalPrice
    ? { amount: String(p.originalPrice), formatted: `₹${p.originalPrice.toLocaleString("en-IN")}` }
    : null,
  discountPercent:
    p.originalPrice > p.price
      ? Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100)
      : null,
  isPersonalizable: p.personalizable,
  isMadeToOrder: false,
  isBestseller: true,
  isNewArrival: false,
  categoryName: p.category,
  variantCount: 1,
}));

export const STYLE_GUIDE_TAXONOMY = CATEGORIES.slice(0, 2).map((c) => ({
  id: c.id,
  name: c.name,
  slug: c.href.replace(/^\//, "").replace(/\//g, "-") || c.id,
  href: c.href,
  description: c.description,
  imageUrl: c.image,
}));
