export type MoneyDisplay = {
  amount: string;
  formatted: string;
};

export type ProductCardData = {
  id: string;
  name: string;
  slug: string;
  publicCode: string;
  href: string;
  imageUrl: string;
  imageAlt: string;
  price: MoneyDisplay;
  compareAtPrice: MoneyDisplay | null;
  discountPercent: number | null;
  isPersonalizable: boolean;
  isMadeToOrder: boolean;
  isBestseller: boolean;
  isNewArrival: boolean;
  categoryName: string | null;
  variantCount: number;
};

export type CatalogueTaxonomyItem = {
  id: string;
  name: string;
  slug: string;
  href: string;
  description: string | null;
  imageUrl: string;
};

export type ProductListResult = {
  items: ProductCardData[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

export type ProductDetailData = {
  id: string;
  name: string;
  slug: string;
  publicCode: string;
  shortDescription: string | null;
  description: string | null;
  price: MoneyDisplay;
  compareAtPrice: MoneyDisplay | null;
  discountPercent: number | null;
  isPersonalizable: boolean;
  isMadeToOrder: boolean;
  isFeatured: boolean;
  taxPercentage: string;
  hsnCode: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  media: Array<{ id: string; url: string; altText: string | null; isPrimary: boolean }>;
  variants: Array<{
    id: string;
    sku: string;
    name: string;
    size: string | null;
    colour: string | null;
    material: string | null;
    orientation: string | null;
    finish: string | null;
    price: MoneyDisplay;
    compareAtPrice: MoneyDisplay | null;
    isActive: boolean;
  }>;
  categories: CatalogueTaxonomyItem[];
  related: ProductCardData[];
};
