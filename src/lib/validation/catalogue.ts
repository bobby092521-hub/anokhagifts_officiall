import { z } from "zod";
import { Prisma } from "@prisma/client";

const productStatusSchema = z.enum(["DRAFT", "ACTIVE", "ARCHIVED", "OUT_OF_STOCK"]);
const productTypeSchema = z.enum(["STANDARD", "PERSONALIZED", "BUNDLE", "DIGITAL", "SERVICE"]);
const inventoryPolicySchema = z.enum(["DENY", "CONTINUE"]);

const moneyString = z
  .string()
  .trim()
  .min(1, "Amount is required.")
  .regex(/^\d+(\.\d{1,2})?$/, "Enter a valid amount.")
  .transform((v) => new Prisma.Decimal(v));

const optionalMoney = z
  .string()
  .optional()
  .transform((v) => (v?.trim() ? v.trim() : ""))
  .refine((v) => v === "" || /^\d+(\.\d{1,2})?$/.test(v), "Enter a valid amount.")
  .transform((v) => (v ? new Prisma.Decimal(v) : null));

const optionalUrl = z
  .string()
  .optional()
  .transform((v) => (v?.trim() ? v.trim() : ""))
  .refine(
    (v) => v === "" || v.startsWith("/") || /^https?:\/\//i.test(v),
    "Enter a valid URL or site path.",
  )
  .transform((v) => (v || null));

export const productFormSchema = z.object({
  name: z.string().trim().min(1, "Name is required.").max(200),
  slug: z
    .string()
    .trim()
    .max(220)
    .optional()
    .transform((v) => (v?.trim() ? v.trim() : undefined)),
  shortDescription: z
    .string()
    .optional()
    .transform((v) => (v?.trim() ? v.trim() : null))
    .refine((v) => v === null || v.length <= 500, "Max 500 characters."),
  description: z
    .string()
    .optional()
    .transform((v) => (v?.trim() ? v.trim() : null)),
  productType: productTypeSchema.default("STANDARD"),
  status: productStatusSchema.default("DRAFT"),
  basePrice: moneyString,
  compareAtPrice: optionalMoney,
  costPrice: optionalMoney,
  taxPercentage: z
    .string()
    .optional()
    .transform((v) => (v?.trim() ? v.trim() : "0"))
    .refine((v) => /^\d+(\.\d{1,2})?$/.test(v), "Invalid tax.")
    .transform((v) => new Prisma.Decimal(v)),
  hsnCode: z
    .string()
    .optional()
    .transform((v) => (v?.trim() ? v.trim() : null))
    .refine((v) => v === null || v.length <= 20, "Max 20 characters."),
  isPersonalizable: z.boolean(),
  isMadeToOrder: z.boolean(),
  isFeatured: z.boolean(),
  seoTitle: z
    .string()
    .optional()
    .transform((v) => (v?.trim() ? v.trim() : null))
    .refine((v) => v === null || v.length <= 180, "Max 180 characters."),
  seoDescription: z
    .string()
    .optional()
    .transform((v) => (v?.trim() ? v.trim() : null))
    .refine((v) => v === null || v.length <= 320, "Max 320 characters."),
  categoryIds: z.array(z.string().trim().min(1)).default([]),
  collectionIds: z.array(z.string().trim().min(1)).default([]),
  occasionIds: z.array(z.string().trim().min(1)).default([]),
  recipientIds: z.array(z.string().trim().min(1)).default([]),
});

export const productStatusChangeSchema = z.object({
  productId: z.string().trim().min(1),
  status: productStatusSchema,
});

export const variantFormSchema = z.object({
  id: z.string().trim().optional(),
  productId: z.string().trim().min(1),
  sku: z.string().trim().min(1, "SKU is required.").max(64),
  name: z.string().trim().min(1, "Variant name is required.").max(180),
  size: z.string().optional().transform((v) => (v?.trim() ? v.trim() : null)),
  colour: z.string().optional().transform((v) => (v?.trim() ? v.trim() : null)),
  material: z.string().optional().transform((v) => (v?.trim() ? v.trim() : null)),
  price: moneyString,
  compareAtPrice: optionalMoney,
  inventoryQuantity: z.coerce.number().int().min(0).default(0),
  lowStockThreshold: z.coerce.number().int().min(0).default(5),
  inventoryPolicy: inventoryPolicySchema.default("DENY"),
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().int().default(0),
});

export const inventoryAdjustSchema = z.object({
  variantId: z.string().trim().min(1),
  adjustmentQuantity: z.coerce.number().int().refine((n) => n !== 0, "Adjustment cannot be zero."),
  reason: z.string().trim().min(1, "Reason is required.").max(255),
  note: z
    .string()
    .optional()
    .transform((v) => (v?.trim() ? v.trim() : null))
    .refine((v) => v === null || v.length <= 500, "Max 500 characters."),
});

const taxonomyBaseSchema = z.object({
  name: z.string().trim().min(1, "Name is required.").max(150),
  slug: z
    .string()
    .trim()
    .max(180)
    .optional()
    .transform((v) => (v?.trim() ? v.trim() : undefined)),
  description: z
    .string()
    .optional()
    .transform((v) => (v?.trim() ? v.trim() : null)),
  imageUrl: optionalUrl,
  status: productStatusSchema.default("DRAFT"),
  sortOrder: z.coerce.number().int().default(0),
  seoTitle: z
    .string()
    .optional()
    .transform((v) => (v?.trim() ? v.trim() : null))
    .refine((v) => v === null || v.length <= 180, "Max 180 characters."),
  seoDescription: z
    .string()
    .optional()
    .transform((v) => (v?.trim() ? v.trim() : null))
    .refine((v) => v === null || v.length <= 320, "Max 320 characters."),
});

export const categoryFormSchema = taxonomyBaseSchema.extend({
  parentId: z
    .string()
    .optional()
    .transform((v) => (v?.trim() ? v.trim() : null)),
});

export const collectionFormSchema = taxonomyBaseSchema;
export const occasionFormSchema = taxonomyBaseSchema.omit({
  seoTitle: true,
  seoDescription: true,
});
export const recipientFormSchema = taxonomyBaseSchema.omit({
  seoTitle: true,
  seoDescription: true,
});

export const productMediaFormSchema = z.object({
  productId: z.string().trim().min(1),
  variantId: z
    .string()
    .optional()
    .transform((v) => (v?.trim() ? v.trim() : null)),
  url: z.string().trim().min(1, "Media URL is required.").max(500),
  altText: z
    .string()
    .optional()
    .transform((v) => (v?.trim() ? v.trim() : null))
    .refine((v) => v === null || v.length <= 255, "Max 255 characters."),
  sortOrder: z.coerce.number().int().default(0),
  isPrimary: z.boolean().default(false),
});

export const productMediaReorderSchema = z.object({
  productId: z.string().trim().min(1),
  mediaIds: z.array(z.string().trim().min(1)).min(1),
});

export const productMediaPrimarySchema = z.object({
  productId: z.string().trim().min(1),
  mediaId: z.string().trim().min(1),
});

export function parseProductForm(formData: FormData) {
  return productFormSchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug") ?? "",
    shortDescription: formData.get("shortDescription") ?? "",
    description: formData.get("description") ?? "",
    productType: formData.get("productType") ?? "STANDARD",
    status: formData.get("status") ?? "DRAFT",
    basePrice: formData.get("basePrice"),
    compareAtPrice: formData.get("compareAtPrice") ?? "",
    costPrice: formData.get("costPrice") ?? "",
    taxPercentage: formData.get("taxPercentage") ?? "0",
    hsnCode: formData.get("hsnCode") ?? "",
    isPersonalizable:
      formData.get("isPersonalizable") === "on" ||
      formData.get("isPersonalizable") === "true",
    isMadeToOrder:
      formData.get("isMadeToOrder") === "on" ||
      formData.get("isMadeToOrder") === "true",
    isFeatured:
      formData.get("isFeatured") === "on" || formData.get("isFeatured") === "true",
    seoTitle: formData.get("seoTitle") ?? "",
    seoDescription: formData.get("seoDescription") ?? "",
    categoryIds: String(formData.get("categoryIds") ?? "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
    collectionIds: String(formData.get("collectionIds") ?? "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
    occasionIds: String(formData.get("occasionIds") ?? "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
    recipientIds: String(formData.get("recipientIds") ?? "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
  });
}

export function parseVariantForm(formData: FormData) {
  return variantFormSchema.safeParse({
    id: formData.get("id") ?? "",
    productId: formData.get("productId"),
    sku: formData.get("sku"),
    name: formData.get("name"),
    size: formData.get("size") ?? "",
    colour: formData.get("colour") ?? "",
    material: formData.get("material") ?? "",
    price: formData.get("price"),
    compareAtPrice: formData.get("compareAtPrice") ?? "",
    inventoryQuantity: formData.get("inventoryQuantity") ?? "0",
    lowStockThreshold: formData.get("lowStockThreshold") ?? "5",
    inventoryPolicy: formData.get("inventoryPolicy") ?? "DENY",
    isActive:
      formData.get("isActive") === "on" || formData.get("isActive") === "true",
    sortOrder: formData.get("sortOrder") ?? "0",
  });
}

export function parseInventoryAdjust(formData: FormData) {
  return inventoryAdjustSchema.safeParse({
    variantId: formData.get("variantId"),
    adjustmentQuantity: formData.get("adjustmentQuantity"),
    reason: formData.get("reason"),
    note: formData.get("note") ?? "",
  });
}

export function parseCategoryForm(formData: FormData) {
  return categoryFormSchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug") ?? "",
    description: formData.get("description") ?? "",
    imageUrl: formData.get("imageUrl") ?? "",
    status: formData.get("status") ?? "DRAFT",
    sortOrder: formData.get("sortOrder") ?? "0",
    seoTitle: formData.get("seoTitle") ?? "",
    seoDescription: formData.get("seoDescription") ?? "",
    parentId: formData.get("parentId") ?? "",
  });
}

export function parseCollectionForm(formData: FormData) {
  return collectionFormSchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug") ?? "",
    description: formData.get("description") ?? "",
    imageUrl: formData.get("imageUrl") ?? "",
    status: formData.get("status") ?? "DRAFT",
    sortOrder: formData.get("sortOrder") ?? "0",
    seoTitle: formData.get("seoTitle") ?? "",
    seoDescription: formData.get("seoDescription") ?? "",
  });
}

export function parseOccasionForm(formData: FormData) {
  return occasionFormSchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug") ?? "",
    description: formData.get("description") ?? "",
    imageUrl: formData.get("imageUrl") ?? "",
    status: formData.get("status") ?? "ACTIVE",
    sortOrder: formData.get("sortOrder") ?? "0",
  });
}

export function parseRecipientForm(formData: FormData) {
  return recipientFormSchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug") ?? "",
    description: formData.get("description") ?? "",
    imageUrl: formData.get("imageUrl") ?? "",
    status: formData.get("status") ?? "ACTIVE",
    sortOrder: formData.get("sortOrder") ?? "0",
  });
}

export function parseProductMediaForm(formData: FormData) {
  return productMediaFormSchema.safeParse({
    productId: formData.get("productId"),
    variantId: formData.get("variantId") ?? "",
    url: formData.get("url"),
    altText: formData.get("altText") ?? "",
    sortOrder: formData.get("sortOrder") ?? "0",
    isPrimary:
      formData.get("isPrimary") === "on" || formData.get("isPrimary") === "true",
  });
}
