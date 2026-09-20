"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { AuthError, assertPermission } from "@/lib/auth/authorize";
import { writeAuditLog } from "@/lib/auth/audit";
import { PERMISSIONS } from "@/lib/auth/types";
import {
  type AdminActionState,
  fieldErrorsFromZod,
  parseId,
} from "@/lib/admin/action-utils";
import { ensureUniqueSlug, slugify } from "@/lib/admin/slug";
import { revalidateCatalogueEntity } from "@/lib/admin/revalidate";
import { getMediaStorage } from "@/lib/media/storage";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import {
  parseCategoryForm,
  parseCollectionForm,
  parseInventoryAdjust,
  parseOccasionForm,
  parseProductForm,
  parseProductMediaForm,
  parseRecipientForm,
  parseVariantForm,
  productMediaPrimarySchema,
  productMediaReorderSchema,
  productStatusChangeSchema,
} from "@/lib/validation/catalogue";

async function clientMeta() {
  const h = await headers();
  return {
    ipAddress: h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? h.get("x-real-ip"),
    userAgent: h.get("user-agent"),
  };
}

function actionError(err: unknown): AdminActionState {
  if (err instanceof AuthError) return { error: err.message };
  if (err instanceof Error) return { error: err.message };
  return { error: "Something went wrong." };
}

async function wouldCreateCategoryCycle(
  categoryId: string,
  newParentId: string | null,
): Promise<boolean> {
  if (!newParentId) return false;
  if (newParentId === categoryId) return true;
  let current: string | null = newParentId;
  const seen = new Set<string>();
  while (current) {
    if (current === categoryId) return true;
    if (seen.has(current)) return true;
    seen.add(current);
    const row: { parentId: string | null } | null =
      await prisma.category.findUnique({
        where: { id: current },
        select: { parentId: true },
      });
    current = row?.parentId ?? null;
  }
  return false;
}

async function syncProductRelations(
  productId: string,
  ids: {
    categoryIds: string[];
    collectionIds: string[];
    occasionIds: string[];
    recipientIds: string[];
  },
  tx: Prisma.TransactionClient | typeof prisma = prisma,
) {
  await tx.productCategory.deleteMany({ where: { productId } });
  await tx.productCollection.deleteMany({ where: { productId } });
  await tx.productOccasion.deleteMany({ where: { productId } });
  await tx.productRecipient.deleteMany({ where: { productId } });
  if (ids.categoryIds.length) {
    await tx.productCategory.createMany({
      data: ids.categoryIds.map((categoryId) => ({ productId, categoryId })),
      skipDuplicates: true,
    });
  }
  if (ids.collectionIds.length) {
    await tx.productCollection.createMany({
      data: ids.collectionIds.map((collectionId) => ({ productId, collectionId })),
      skipDuplicates: true,
    });
  }
  if (ids.occasionIds.length) {
    await tx.productOccasion.createMany({
      data: ids.occasionIds.map((occasionId) => ({ productId, occasionId })),
      skipDuplicates: true,
    });
  }
  if (ids.recipientIds.length) {
    await tx.productRecipient.createMany({
      data: ids.recipientIds.map((recipientId) => ({ productId, recipientId })),
      skipDuplicates: true,
    });
  }
}

export async function createProductAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  try {
    const session = await assertPermission(PERMISSIONS.CATALOGUE_PRODUCT_CREATE);
    const parsed = parseProductForm(formData);
    if (!parsed.success) return { fieldErrors: fieldErrorsFromZod(parsed.error) };
    const data = parsed.data;
    const meta = await clientMeta();

    const slug = data.slug
      ? slugify(data.slug)
      : await ensureUniqueSlug(data.name, async (s) =>
          Boolean(await prisma.product.findFirst({ where: { slug: s } })),
        );

    const publicCode = `AG-P-${Date.now().toString(36).toUpperCase()}`;
    const publishedAt =
      data.status === "ACTIVE" ? new Date() : null;

    const product = await prisma.$transaction(async (tx) => {
      const created = await tx.product.create({
        data: {
          publicCode,
          name: data.name,
          slug,
          shortDescription: data.shortDescription,
          description: data.description,
          productType: data.productType,
          status: data.status,
          basePrice: data.basePrice,
          compareAtPrice: data.compareAtPrice,
          costPrice: data.costPrice,
          taxPercentage: data.taxPercentage,
          hsnCode: data.hsnCode,
          isPersonalizable: data.isPersonalizable,
          isMadeToOrder: data.isMadeToOrder,
          isFeatured: data.isFeatured,
          seoTitle: data.seoTitle,
          seoDescription: data.seoDescription,
          publishedAt,
        },
      });
      await syncProductRelations(
        created.id,
        {
          categoryIds: data.categoryIds,
          collectionIds: data.collectionIds,
          occasionIds: data.occasionIds,
          recipientIds: data.recipientIds,
        },
        tx,
      );
      return created;
    });

    await writeAuditLog({
      actorId: session.userId,
      action: "CREATE",
      entityType: "Product",
      entityId: product.id,
      metadata: { slug: product.slug, status: product.status },
      ...meta,
    });

    revalidateCatalogueEntity("products", product.slug);
    redirect(`/dashadmin/catalogue/products/${product.id}/edit`);
  } catch (err) {
    if (err && typeof err === "object" && "digest" in err) throw err;
    return actionError(err);
  }
}

export async function updateProductAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  try {
    const session = await assertPermission(PERMISSIONS.CATALOGUE_PRODUCT_UPDATE);
    const productId = parseId(formData);
    if (!productId) return { error: "Product not found." };

    const parsed = parseProductForm(formData);
    if (!parsed.success) return { fieldErrors: fieldErrorsFromZod(parsed.error) };
    const data = parsed.data;
    const meta = await clientMeta();

    const existing = await prisma.product.findFirst({
      where: { id: productId, deletedAt: null },
    });
    if (!existing) return { error: "Product not found." };

    let slug = existing.slug;
    if (data.slug) {
      const next = slugify(data.slug);
      if (next !== existing.slug) {
        slug = await ensureUniqueSlug(next, async (s) =>
          Boolean(
            await prisma.product.findFirst({
              where: { slug: s, id: { not: productId } },
            }),
          ),
        );
      }
    }

    let publishedAt = existing.publishedAt;
    if (data.status === "ACTIVE" && !publishedAt) publishedAt = new Date();
    if (data.status === "DRAFT" || data.status === "ARCHIVED") publishedAt = null;

    const product = await prisma.$transaction(async (tx) => {
      const updated = await tx.product.update({
        where: { id: productId },
        data: {
          name: data.name,
          slug,
          shortDescription: data.shortDescription,
          description: data.description,
          productType: data.productType,
          status: data.status,
          basePrice: data.basePrice,
          compareAtPrice: data.compareAtPrice,
          costPrice: data.costPrice,
          taxPercentage: data.taxPercentage,
          hsnCode: data.hsnCode,
          isPersonalizable: data.isPersonalizable,
          isMadeToOrder: data.isMadeToOrder,
          isFeatured: data.isFeatured,
          seoTitle: data.seoTitle,
          seoDescription: data.seoDescription,
          publishedAt,
        },
      });
      await syncProductRelations(
        productId,
        {
          categoryIds: data.categoryIds,
          collectionIds: data.collectionIds,
          occasionIds: data.occasionIds,
          recipientIds: data.recipientIds,
        },
        tx,
      );
      return updated;
    });

    await writeAuditLog({
      actorId: session.userId,
      action: "UPDATE",
      entityType: "Product",
      entityId: product.id,
      metadata: { slug: product.slug, status: product.status },
      ...meta,
    });

    revalidateCatalogueEntity("products", product.slug);
    if (existing.slug !== product.slug) {
      revalidateCatalogueEntity("products", existing.slug);
    }
    return { ok: true, message: "Product saved.", id: product.id };
  } catch (err) {
    return actionError(err);
  }
}

export async function setProductStatusAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  try {
    const perm =
      formData.get("status") === "ACTIVE"
        ? PERMISSIONS.CATALOGUE_PRODUCT_PUBLISH
        : PERMISSIONS.CATALOGUE_PRODUCT_UPDATE;
    const session = await assertPermission(perm);
    const parsed = productStatusChangeSchema.safeParse({
      productId: formData.get("productId"),
      status: formData.get("status"),
    });
    if (!parsed.success) return { fieldErrors: fieldErrorsFromZod(parsed.error) };
    const meta = await clientMeta();

    const existing = await prisma.product.findFirst({
      where: { id: parsed.data.productId, deletedAt: null },
    });
    if (!existing) return { error: "Product not found." };

    let publishedAt = existing.publishedAt;
    if (parsed.data.status === "ACTIVE" && !publishedAt) publishedAt = new Date();
    if (parsed.data.status === "DRAFT" || parsed.data.status === "ARCHIVED") {
      publishedAt = null;
    }

    const product = await prisma.product.update({
      where: { id: existing.id },
      data: { status: parsed.data.status, publishedAt },
    });

    await writeAuditLog({
      actorId: session.userId,
      action: "STATUS_CHANGE",
      entityType: "Product",
      entityId: product.id,
      metadata: { from: existing.status, to: product.status },
      ...meta,
    });

    revalidateCatalogueEntity("products", product.slug);
    return { ok: true, message: "Status updated." };
  } catch (err) {
    return actionError(err);
  }
}

export async function archiveProductAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  try {
    const session = await assertPermission(PERMISSIONS.CATALOGUE_PRODUCT_UPDATE);
    const productId = parseId(formData, "productId");
    if (!productId) return { error: "Product not found." };
    const meta = await clientMeta();

    const existing = await prisma.product.findFirst({
      where: { id: productId, deletedAt: null },
    });
    if (!existing) return { error: "Product not found." };

    const product = await prisma.product.update({
      where: { id: productId },
      data: {
        status: "ARCHIVED",
        publishedAt: null,
        deletedAt: new Date(),
      },
    });

    await writeAuditLog({
      actorId: session.userId,
      action: "DELETE",
      entityType: "Product",
      entityId: product.id,
      metadata: { archived: true },
      ...meta,
    });

    revalidateCatalogueEntity("products", product.slug);
    return { ok: true, message: "Product archived." };
  } catch (err) {
    return actionError(err);
  }
}

export async function upsertVariantAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  try {
    const session = await assertPermission(PERMISSIONS.CATALOGUE_VARIANT_MANAGE);
    const parsed = parseVariantForm(formData);
    if (!parsed.success) return { fieldErrors: fieldErrorsFromZod(parsed.error) };
    const data = parsed.data;
    const meta = await clientMeta();

    const product = await prisma.product.findFirst({
      where: { id: data.productId, deletedAt: null },
    });
    if (!product) return { error: "Product not found." };

    const variant = await prisma.$transaction(async (tx) => {
      if (data.id) {
        return tx.productVariant.update({
          where: { id: data.id },
          data: {
            sku: data.sku,
            name: data.name,
            size: data.size,
            colour: data.colour,
            material: data.material,
            price: data.price,
            compareAtPrice: data.compareAtPrice,
            inventoryQuantity: data.inventoryQuantity,
            lowStockThreshold: data.lowStockThreshold,
            inventoryPolicy: data.inventoryPolicy,
            isActive: data.isActive,
            sortOrder: data.sortOrder,
          },
        });
      }
      return tx.productVariant.create({
        data: {
          productId: data.productId,
          sku: data.sku,
          name: data.name,
          size: data.size,
          colour: data.colour,
          material: data.material,
          price: data.price,
          compareAtPrice: data.compareAtPrice,
          inventoryQuantity: data.inventoryQuantity,
          lowStockThreshold: data.lowStockThreshold,
          inventoryPolicy: data.inventoryPolicy,
          isActive: data.isActive,
          sortOrder: data.sortOrder,
        },
      });
    });

    await writeAuditLog({
      actorId: session.userId,
      action: data.id ? "UPDATE" : "CREATE",
      entityType: "ProductVariant",
      entityId: variant.id,
      metadata: { productId: data.productId, sku: variant.sku },
      ...meta,
    });

    revalidateCatalogueEntity("products", product.slug);
    return { ok: true, message: "Variant saved.", id: variant.id };
  } catch (err) {
    return actionError(err);
  }
}

export async function deactivateVariantAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  try {
    const session = await assertPermission(PERMISSIONS.CATALOGUE_VARIANT_MANAGE);
    const variantId = parseId(formData, "variantId");
    if (!variantId) return { error: "Variant not found." };
    const meta = await clientMeta();

    const variant = await prisma.productVariant.update({
      where: { id: variantId },
      data: { isActive: false },
      include: { product: { select: { slug: true } } },
    });

    await writeAuditLog({
      actorId: session.userId,
      action: "STATUS_CHANGE",
      entityType: "ProductVariant",
      entityId: variant.id,
      metadata: { isActive: false },
      ...meta,
    });

    revalidateCatalogueEntity("products", variant.product.slug);
    return { ok: true, message: "Variant deactivated." };
  } catch (err) {
    return actionError(err);
  }
}

export async function adjustInventoryAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  try {
    const session = await assertPermission(PERMISSIONS.INVENTORY_ADJUST);
    const parsed = parseInventoryAdjust(formData);
    if (!parsed.success) return { fieldErrors: fieldErrorsFromZod(parsed.error) };
    const data = parsed.data;
    const meta = await clientMeta();

    const result = await prisma.$transaction(async (tx) => {
      const variant = await tx.productVariant.findUnique({
        where: { id: data.variantId },
        include: { product: { select: { slug: true } } },
      });
      if (!variant) throw new Error("Variant not found.");

      const newQuantity = variant.inventoryQuantity + data.adjustmentQuantity;
      if (newQuantity < 0) {
        throw new Error("Inventory cannot go below zero.");
      }

      await tx.inventoryAdjustment.create({
        data: {
          variantId: variant.id,
          previousQuantity: variant.inventoryQuantity,
          adjustmentQuantity: data.adjustmentQuantity,
          newQuantity,
          reason: data.reason,
          note: data.note,
          actorId: session.userId,
        },
      });

      const updated = await tx.productVariant.update({
        where: { id: variant.id },
        data: { inventoryQuantity: newQuantity },
      });
      return { variant: updated, slug: variant.product.slug };
    });

    await writeAuditLog({
      actorId: session.userId,
      action: "UPDATE",
      entityType: "InventoryAdjustment",
      entityId: result.variant.id,
      metadata: {
        adjustmentQuantity: data.adjustmentQuantity,
        newQuantity: result.variant.inventoryQuantity,
      },
      ...meta,
    });

    revalidateCatalogueEntity("products", result.slug);
    return { ok: true, message: "Inventory adjusted." };
  } catch (err) {
    return actionError(err);
  }
}

export async function createCategoryAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  try {
    const session = await assertPermission(PERMISSIONS.CATALOGUE_CATEGORY_MANAGE);
    const parsed = parseCategoryForm(formData);
    if (!parsed.success) return { fieldErrors: fieldErrorsFromZod(parsed.error) };
    const data = parsed.data;
    const meta = await clientMeta();

    if (data.parentId && (await wouldCreateCategoryCycle("", data.parentId))) {
      return { error: "Invalid parent category." };
    }

    const slug = data.slug
      ? slugify(data.slug)
      : await ensureUniqueSlug(data.name, async (s) =>
          Boolean(await prisma.category.findFirst({ where: { slug: s } })),
        );

    const category = await prisma.category.create({
      data: {
        name: data.name,
        slug,
        description: data.description,
        imageUrl: data.imageUrl,
        status: data.status,
        sortOrder: data.sortOrder,
        seoTitle: data.seoTitle,
        seoDescription: data.seoDescription,
        parentId: data.parentId,
      },
    });

    await writeAuditLog({
      actorId: session.userId,
      action: "CREATE",
      entityType: "Category",
      entityId: category.id,
      metadata: { slug: category.slug },
      ...meta,
    });

    revalidateCatalogueEntity("categories", category.slug);
    redirect(`/dashadmin/catalogue/categories/${category.id}/edit`);
  } catch (err) {
    if (err && typeof err === "object" && "digest" in err) throw err;
    return actionError(err);
  }
}

export async function updateCategoryAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  try {
    const session = await assertPermission(PERMISSIONS.CATALOGUE_CATEGORY_MANAGE);
    const categoryId = parseId(formData);
    if (!categoryId) return { error: "Category not found." };
    const parsed = parseCategoryForm(formData);
    if (!parsed.success) return { fieldErrors: fieldErrorsFromZod(parsed.error) };
    const data = parsed.data;
    const meta = await clientMeta();

    const existing = await prisma.category.findFirst({
      where: { id: categoryId, deletedAt: null },
    });
    if (!existing) return { error: "Category not found." };

    if (data.parentId && (await wouldCreateCategoryCycle(categoryId, data.parentId))) {
      return { error: "Parent would create a cycle." };
    }

    let slug = existing.slug;
    if (data.slug) {
      const next = slugify(data.slug);
      if (next !== existing.slug) {
        slug = await ensureUniqueSlug(next, async (s) =>
          Boolean(
            await prisma.category.findFirst({
              where: { slug: s, id: { not: categoryId } },
            }),
          ),
        );
      }
    }

    const category = await prisma.category.update({
      where: { id: categoryId },
      data: {
        name: data.name,
        slug,
        description: data.description,
        imageUrl: data.imageUrl,
        status: data.status,
        sortOrder: data.sortOrder,
        seoTitle: data.seoTitle,
        seoDescription: data.seoDescription,
        parentId: data.parentId,
      },
    });

    await writeAuditLog({
      actorId: session.userId,
      action: "UPDATE",
      entityType: "Category",
      entityId: category.id,
      metadata: { slug: category.slug },
      ...meta,
    });

    revalidateCatalogueEntity("categories", category.slug);
    if (existing.slug !== category.slug) {
      revalidateCatalogueEntity("categories", existing.slug);
    }
    return { ok: true, message: "Category saved." };
  } catch (err) {
    return actionError(err);
  }
}

export async function archiveCategoryAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  return archiveTaxonomy("Category", formData, PERMISSIONS.CATALOGUE_CATEGORY_MANAGE, "categories");
}

async function archiveTaxonomy(
  entityType: "Category" | "Collection" | "Occasion" | "Recipient",
  formData: FormData,
  permission: string,
  revalidateKey: "categories" | "collections" | "occasions" | "recipients",
): Promise<AdminActionState> {
  try {
    const session = await assertPermission(permission);
    const id = parseId(formData);
    if (!id) return { error: "Record not found." };
    const meta = await clientMeta();

    const model = entityType.toLowerCase() as
      | "category"
      | "collection"
      | "occasion"
      | "recipient";
    const delegate = prisma[model] as {
      findFirst: (args: unknown) => Promise<{ id: string; slug: string } | null>;
      update: (args: unknown) => Promise<{ id: string; slug: string }>;
    };

    const existing = await delegate.findFirst({
      where: { id, ...(model === "category" || model === "collection" ? { deletedAt: null } : {}) },
    });
    if (!existing) return { error: "Record not found." };

    const row = await delegate.update({
      where: { id },
      data: {
        status: "ARCHIVED",
        ...(model === "category" || model === "collection"
          ? { deletedAt: new Date() }
          : {}),
      },
    });

    await writeAuditLog({
      actorId: session.userId,
      action: "DELETE",
      entityType,
      entityId: row.id,
      metadata: { archived: true },
      ...meta,
    });

    revalidateCatalogueEntity(revalidateKey, row.slug);
    return { ok: true, message: `${entityType} archived.` };
  } catch (err) {
    return actionError(err);
  }
}

export async function createCollectionAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  return createTaxonomy("Collection", formData, PERMISSIONS.CATALOGUE_COLLECTION_MANAGE, parseCollectionForm, "collections");
}

export async function updateCollectionAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  return updateTaxonomy("Collection", formData, PERMISSIONS.CATALOGUE_COLLECTION_MANAGE, parseCollectionForm, "collections");
}

export async function archiveCollectionAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  return archiveTaxonomy("Collection", formData, PERMISSIONS.CATALOGUE_COLLECTION_MANAGE, "collections");
}

export async function createOccasionAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  return createTaxonomy("Occasion", formData, PERMISSIONS.CATALOGUE_OCCASION_MANAGE, parseOccasionForm, "occasions");
}

export async function updateOccasionAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  return updateTaxonomy("Occasion", formData, PERMISSIONS.CATALOGUE_OCCASION_MANAGE, parseOccasionForm, "occasions");
}

export async function archiveOccasionAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  return archiveTaxonomy("Occasion", formData, PERMISSIONS.CATALOGUE_OCCASION_MANAGE, "occasions");
}

export async function createRecipientAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  return createTaxonomy("Recipient", formData, PERMISSIONS.CATALOGUE_RECIPIENT_MANAGE, parseRecipientForm, "recipients");
}

export async function updateRecipientAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  return updateTaxonomy("Recipient", formData, PERMISSIONS.CATALOGUE_RECIPIENT_MANAGE, parseRecipientForm, "recipients");
}

export async function archiveRecipientAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  return archiveTaxonomy("Recipient", formData, PERMISSIONS.CATALOGUE_RECIPIENT_MANAGE, "recipients");
}

type ParseFn = (formData: FormData) => { success: boolean; data?: Record<string, unknown>; error?: import("zod").ZodError };

async function createTaxonomy(
  entityType: "Collection" | "Occasion" | "Recipient",
  formData: FormData,
  permission: string,
  parse: ParseFn,
  revalidateKey: "collections" | "occasions" | "recipients",
): Promise<AdminActionState> {
  try {
    const session = await assertPermission(permission);
    const parsed = parse(formData);
    if (!parsed.success || !parsed.data) {
      return { fieldErrors: fieldErrorsFromZod(parsed.error!) };
    }
    const data = parsed.data as {
      name: string;
      slug?: string;
      description: string | null;
      imageUrl: string | null;
      status: "DRAFT" | "ACTIVE" | "ARCHIVED" | "OUT_OF_STOCK";
      sortOrder: number;
      seoTitle?: string | null;
      seoDescription?: string | null;
    };
    const meta = await clientMeta();

    const model = entityType.toLowerCase() as "collection" | "occasion" | "recipient";
    const slug = data.slug
      ? slugify(data.slug)
      : await ensureUniqueSlug(data.name, async (s) => {
          const row = await (prisma[model] as { findFirst: (args: unknown) => Promise<unknown> }).findFirst({
            where: { slug: s },
          });
          return Boolean(row);
        });

    const row = await (prisma[model] as { create: (args: unknown) => Promise<{ id: string; slug: string }> }).create({
      data: {
        name: data.name,
        slug,
        description: data.description,
        imageUrl: data.imageUrl,
        status: data.status,
        sortOrder: data.sortOrder,
        ...(data.seoTitle !== undefined ? { seoTitle: data.seoTitle } : {}),
        ...(data.seoDescription !== undefined ? { seoDescription: data.seoDescription } : {}),
      },
    });

    await writeAuditLog({
      actorId: session.userId,
      action: "CREATE",
      entityType,
      entityId: row.id,
      metadata: { slug: row.slug },
      ...meta,
    });

    revalidateCatalogueEntity(revalidateKey, row.slug);
    redirect(`/dashadmin/catalogue/${revalidateKey}/${row.id}/edit`);
  } catch (err) {
    if (err && typeof err === "object" && "digest" in err) throw err;
    return actionError(err);
  }
}

async function updateTaxonomy(
  entityType: "Collection" | "Occasion" | "Recipient",
  formData: FormData,
  permission: string,
  parse: ParseFn,
  revalidateKey: "collections" | "occasions" | "recipients",
): Promise<AdminActionState> {
  try {
    const session = await assertPermission(permission);
    const id = parseId(formData);
    if (!id) return { error: "Record not found." };
    const parsed = parse(formData);
    if (!parsed.success || !parsed.data) {
      return { fieldErrors: fieldErrorsFromZod(parsed.error!) };
    }
    const data = parsed.data as {
      name: string;
      slug?: string;
      description: string | null;
      imageUrl: string | null;
      status: "DRAFT" | "ACTIVE" | "ARCHIVED" | "OUT_OF_STOCK";
      sortOrder: number;
      seoTitle?: string | null;
      seoDescription?: string | null;
    };
    const meta = await clientMeta();

    const model = entityType.toLowerCase() as "collection" | "occasion" | "recipient";
    const delegate = prisma[model] as {
      findFirst: (args: unknown) => Promise<{ id: string; slug: string } | null>;
      update: (args: unknown) => Promise<{ id: string; slug: string }>;
    };

    const existing = await delegate.findFirst({
      where: {
        id,
        ...(model === "collection" ? { deletedAt: null } : {}),
      },
    });
    if (!existing) return { error: "Record not found." };

    let slug = existing.slug;
    if (data.slug) {
      const next = slugify(data.slug);
      if (next !== existing.slug) {
        slug = await ensureUniqueSlug(next, async (s) =>
          Boolean(
            await delegate.findFirst({
              where: { slug: s, id: { not: id } },
            }),
          ),
        );
      }
    }

    const row = await delegate.update({
      where: { id },
      data: {
        name: data.name,
        slug,
        description: data.description,
        imageUrl: data.imageUrl,
        status: data.status,
        sortOrder: data.sortOrder,
        ...(data.seoTitle !== undefined ? { seoTitle: data.seoTitle } : {}),
        ...(data.seoDescription !== undefined ? { seoDescription: data.seoDescription } : {}),
      },
    });

    await writeAuditLog({
      actorId: session.userId,
      action: "UPDATE",
      entityType,
      entityId: row.id,
      metadata: { slug: row.slug },
      ...meta,
    });

    revalidateCatalogueEntity(revalidateKey, row.slug);
    if (existing.slug !== row.slug) {
      revalidateCatalogueEntity(revalidateKey, existing.slug);
    }
    return { ok: true, message: `${entityType} saved.` };
  } catch (err) {
    return actionError(err);
  }
}

export async function createProductMediaAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  try {
    const session = await assertPermission(PERMISSIONS.CATALOGUE_MEDIA_MANAGE);
    const parsed = parseProductMediaForm(formData);
    if (!parsed.success) return { fieldErrors: fieldErrorsFromZod(parsed.error) };
    const data = parsed.data;
    const meta = await clientMeta();

    const product = await prisma.product.findFirst({
      where: { id: data.productId, deletedAt: null },
      select: { slug: true },
    });
    if (!product) return { error: "Product not found." };

    const media = await prisma.$transaction(async (tx) => {
      if (data.isPrimary) {
        await tx.productMedia.updateMany({
          where: { productId: data.productId },
          data: { isPrimary: false },
        });
      }
      return tx.productMedia.create({
        data: {
          productId: data.productId,
          variantId: data.variantId,
          url: data.url,
          altText: data.altText,
          sortOrder: data.sortOrder,
          isPrimary: data.isPrimary,
        },
      });
    });

    await writeAuditLog({
      actorId: session.userId,
      action: "CREATE",
      entityType: "ProductMedia",
      entityId: media.id,
      metadata: { productId: data.productId },
      ...meta,
    });

    revalidateCatalogueEntity("products", product.slug);
    return { ok: true, message: "Media added." };
  } catch (err) {
    return actionError(err);
  }
}

export async function reorderProductMediaAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  try {
    const session = await assertPermission(PERMISSIONS.CATALOGUE_MEDIA_MANAGE);
    const parsed = productMediaReorderSchema.safeParse({
      productId: formData.get("productId"),
      mediaIds: String(formData.get("mediaIds") ?? "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    });
    if (!parsed.success) return { fieldErrors: fieldErrorsFromZod(parsed.error) };
    const meta = await clientMeta();

    const product = await prisma.product.findFirst({
      where: { id: parsed.data.productId, deletedAt: null },
      select: { slug: true },
    });
    if (!product) return { error: "Product not found." };

    await prisma.$transaction(
      parsed.data.mediaIds.map((mediaId, index) =>
        prisma.productMedia.updateMany({
          where: { id: mediaId, productId: parsed.data.productId },
          data: { sortOrder: index },
        }),
      ),
    );

    await writeAuditLog({
      actorId: session.userId,
      action: "UPDATE",
      entityType: "ProductMedia",
      entityId: parsed.data.productId,
      metadata: { reorder: parsed.data.mediaIds },
      ...meta,
    });

    revalidateCatalogueEntity("products", product.slug);
    return { ok: true, message: "Media order updated." };
  } catch (err) {
    return actionError(err);
  }
}

export async function setPrimaryProductMediaAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  try {
    const session = await assertPermission(PERMISSIONS.CATALOGUE_MEDIA_MANAGE);
    const parsed = productMediaPrimarySchema.safeParse({
      productId: formData.get("productId"),
      mediaId: formData.get("mediaId"),
    });
    if (!parsed.success) return { fieldErrors: fieldErrorsFromZod(parsed.error) };
    const meta = await clientMeta();

    const product = await prisma.product.findFirst({
      where: { id: parsed.data.productId, deletedAt: null },
      select: { slug: true },
    });
    if (!product) return { error: "Product not found." };

    await prisma.$transaction([
      prisma.productMedia.updateMany({
        where: { productId: parsed.data.productId },
        data: { isPrimary: false },
      }),
      prisma.productMedia.updateMany({
        where: { id: parsed.data.mediaId, productId: parsed.data.productId },
        data: { isPrimary: true },
      }),
    ]);

    await writeAuditLog({
      actorId: session.userId,
      action: "UPDATE",
      entityType: "ProductMedia",
      entityId: parsed.data.mediaId,
      metadata: { isPrimary: true },
      ...meta,
    });

    revalidateCatalogueEntity("products", product.slug);
    return { ok: true, message: "Primary image updated." };
  } catch (err) {
    return actionError(err);
  }
}

const GALLERY_SLOT_MAX = 6;

/** slot: "main" | "1".."6" — main image + up to 6 gallery images */
export async function saveProductImageSlotAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  try {
    const session = await assertPermission(PERMISSIONS.CATALOGUE_MEDIA_MANAGE);
    const productId = parseId(formData, "productId");
    const slotRaw = String(formData.get("slot") ?? "").trim();
    const file = formData.get("file");
    if (!productId) return { error: "Product not found." };
    if (!(file instanceof File) || file.size === 0) {
      return { error: "Choose an image file to upload." };
    }

    const isMain = slotRaw === "main";
    const gallerySlot = Number.parseInt(slotRaw, 10);
    if (
      !isMain &&
      (!Number.isInteger(gallerySlot) ||
        gallerySlot < 1 ||
        gallerySlot > GALLERY_SLOT_MAX)
    ) {
      return { error: "Invalid image slot." };
    }

    const product = await prisma.product.findFirst({
      where: { id: productId, deletedAt: null },
      select: { id: true, slug: true, name: true },
    });
    if (!product) return { error: "Product not found." };

    const buffer = Buffer.from(await file.arrayBuffer());
    const stored = await getMediaStorage().save({
      buffer,
      mimeType: file.type,
      originalName: file.name,
      folder: "products",
    });

    const sortOrder = isMain ? 0 : gallerySlot;
    const altText =
      String(formData.get("altText") ?? "").trim() ||
      `${product.name}${isMain ? " main" : ` image ${gallerySlot}`}`;
    const meta = await clientMeta();

    const media = await prisma.$transaction(async (tx) => {
      if (isMain) {
        await tx.productMedia.updateMany({
          where: { productId },
          data: { isPrimary: false },
        });
        const existingPrimary = await tx.productMedia.findFirst({
          where: {
            productId,
            OR: [{ isPrimary: true }, { sortOrder: 0 }],
          },
          orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }],
        });
        if (existingPrimary) {
          return tx.productMedia.update({
            where: { id: existingPrimary.id },
            data: {
              url: stored.publicUrl,
              altText,
              sortOrder: 0,
              isPrimary: true,
              mediaType: "IMAGE",
            },
          });
        }
        return tx.productMedia.create({
          data: {
            productId,
            url: stored.publicUrl,
            altText,
            sortOrder: 0,
            isPrimary: true,
            mediaType: "IMAGE",
          },
        });
      }

      const existing = await tx.productMedia.findFirst({
        where: { productId, sortOrder, isPrimary: false },
      });
      if (existing) {
        return tx.productMedia.update({
          where: { id: existing.id },
          data: {
            url: stored.publicUrl,
            altText,
            mediaType: "IMAGE",
          },
        });
      }
      return tx.productMedia.create({
        data: {
          productId,
          url: stored.publicUrl,
          altText,
          sortOrder,
          isPrimary: false,
          mediaType: "IMAGE",
        },
      });
    });

    await writeAuditLog({
      actorId: session.userId,
      action: "UPDATE",
      entityType: "ProductMedia",
      entityId: media.id,
      metadata: { productId, slot: slotRaw, url: stored.publicUrl },
      ...meta,
    });

    revalidateCatalogueEntity("products", product.slug);
    revalidatePath(`/dashadmin/catalogue/products/${productId}/edit`);
    return {
      ok: true,
      message: isMain ? "Main image saved." : `Gallery image ${gallerySlot} saved.`,
    };
  } catch (err) {
    return actionError(err);
  }
}

export async function clearProductImageSlotAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  try {
    const session = await assertPermission(PERMISSIONS.CATALOGUE_MEDIA_MANAGE);
    const productId = parseId(formData, "productId");
    const mediaId = parseId(formData, "mediaId");
    if (!productId || !mediaId) return { error: "Image not found." };
    const meta = await clientMeta();

    const product = await prisma.product.findFirst({
      where: { id: productId, deletedAt: null },
      select: { slug: true },
    });
    if (!product) return { error: "Product not found." };

    const deleted = await prisma.productMedia.deleteMany({
      where: { id: mediaId, productId },
    });
    if (!deleted.count) return { error: "Image not found." };

    await writeAuditLog({
      actorId: session.userId,
      action: "DELETE",
      entityType: "ProductMedia",
      entityId: mediaId,
      metadata: { productId },
      ...meta,
    });

    revalidateCatalogueEntity("products", product.slug);
    revalidatePath(`/dashadmin/catalogue/products/${productId}/edit`);
    return { ok: true, message: "Image removed." };
  } catch (err) {
    return actionError(err);
  }
}

export async function uploadProductMediaAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  try {
    await assertPermission(PERMISSIONS.CATALOGUE_MEDIA_MANAGE);
    const productId = parseId(formData, "productId");
    const file = formData.get("file");
    if (!productId) return { error: "Product not found." };
    if (!(file instanceof File) || file.size === 0) {
      return { error: "Choose an image file to upload." };
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const stored = await getMediaStorage().save({
      buffer,
      mimeType: file.type,
      originalName: file.name,
      folder: "products",
    });

    const uploadForm = new FormData();
    uploadForm.set("productId", productId);
    uploadForm.set("url", stored.publicUrl);
    uploadForm.set(
      "altText",
      String(formData.get("altText") ?? file.name.replace(/\.[^.]+$/, "")),
    );
    uploadForm.set("sortOrder", String(formData.get("sortOrder") ?? "0"));
    if (formData.get("isPrimary") === "on" || formData.get("isPrimary") === "true") {
      uploadForm.set("isPrimary", "true");
    }
    return createProductMediaAction(_prev, uploadForm);
  } catch (err) {
    return actionError(err);
  }
}
