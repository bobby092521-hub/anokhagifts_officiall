import { revalidatePath, revalidateTag } from "next/cache";

export const CACHE_TAGS = {
  products: "ag:products",
  categories: "ag:categories",
  collections: "ag:collections",
  occasions: "ag:occasions",
  recipients: "ag:recipients",
  banners: "ag:banners",
  pages: "ag:pages",
  blog: "ag:blog",
  home: "ag:home",
  shop: "ag:shop",
  settings: "ag:settings",
} as const;

export type CacheTagKey = keyof typeof CACHE_TAGS;

function bustTag(tag: string) {
  // Next.js 16 requires a cacheLife profile; "max" is the documented on-demand profile.
  revalidateTag(tag, "max");
}

export function revalidateCatalogueEntity(
  entity: "products" | "categories" | "collections" | "occasions" | "recipients",
  slug?: string,
): void {
  bustTag(CACHE_TAGS[entity]);
  bustTag(CACHE_TAGS.shop);
  bustTag(CACHE_TAGS.home);

  switch (entity) {
    case "products":
      revalidatePath("/shop");
      revalidatePath("/best-sellers");
      revalidatePath("/new-arrivals");
      if (slug) revalidatePath(`/products/${slug}`);
      break;
    case "categories":
      revalidatePath("/shop");
      if (slug) revalidatePath(`/category/${slug}`);
      break;
    case "collections":
      if (slug) revalidatePath(`/collections/${slug}`);
      break;
    case "occasions":
      revalidatePath("/occasions");
      if (slug) revalidatePath(`/occasions/${slug}`);
      break;
    case "recipients":
      revalidatePath("/recipients");
      if (slug) revalidatePath(`/recipients/${slug}`);
      break;
  }
}

export function revalidateContentEntity(
  entity: "banners" | "pages" | "blog" | "settings",
  slug?: string,
): void {
  bustTag(CACHE_TAGS[entity]);
  if (entity === "banners" || entity === "settings") {
    bustTag(CACHE_TAGS.home);
    revalidatePath("/");
  }
  if (entity === "pages") {
    revalidatePath("/");
    if (slug) revalidatePath(`/${slug}`);
  }
  if (entity === "blog") {
    revalidatePath("/blog");
    if (slug) revalidatePath(`/blog/${slug}`);
  }
  if (entity === "settings") {
    revalidatePath("/");
    revalidatePath("/", "layout");
  }
}
