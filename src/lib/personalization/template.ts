import "server-only";

import { prisma } from "@/lib/db/prisma";
import { preferStaticCatalogue } from "@/lib/catalogue/static-store";

export type StorefrontTemplateField = {
  id: string;
  fieldCode: string;
  label: string;
  fieldType: string;
  isRequired: boolean;
  minCharacters: number | null;
  maxCharacters: number | null;
  minImageWidth: number | null;
  minImageHeight: number | null;
  allowedFileTypes: string | null;
  defaultValue: string | null;
  configuration: unknown;
  sortOrder: number;
};

export type StorefrontPersonalizationTemplate = {
  id: string;
  code: string;
  name: string;
  previewWidth: number;
  previewHeight: number;
  personalizationCharge: string;
  fields: StorefrontTemplateField[];
};

export async function getPublishedTemplatesByVariant(
  productId: string,
  variantIds: string[],
): Promise<Record<string, StorefrontPersonalizationTemplate | null>> {
  const out: Record<string, StorefrontPersonalizationTemplate | null> = {};
  await Promise.all(
    variantIds.map(async (variantId) => {
      out[variantId] = await getPublishedTemplateForProduct(productId, variantId);
    }),
  );
  return out;
}

export async function getPublishedTemplateForProduct(
  productId: string,
  variantId: string,
): Promise<StorefrontPersonalizationTemplate | null> {
  if (preferStaticCatalogue()) return null;
  try {
    const bindings = await prisma.productPersonalizationTemplate.findMany({
      where: {
        productId,
        OR: [{ variantId }, { variantId: null }],
      },
      include: {
        template: {
          include: {
            fields: { orderBy: { sortOrder: "asc" } },
          },
        },
      },
      orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
    });

    const match =
      bindings.find((b) => b.variantId === variantId)?.template ??
      bindings.find((b) => !b.variantId)?.template ??
      null;

    if (!match || match.status !== "PUBLISHED" || !match.isActive) {
      return null;
    }

    return {
      id: match.id,
      code: match.code,
      name: match.name,
      previewWidth: match.previewWidth,
      previewHeight: match.previewHeight,
      personalizationCharge: match.personalizationCharge.toFixed(2),
      fields: match.fields.map((f) => ({
        id: f.id,
        fieldCode: f.fieldCode,
        label: f.label,
        fieldType: f.fieldType,
        isRequired: f.isRequired,
        minCharacters: f.minCharacters,
        maxCharacters: f.maxCharacters,
        minImageWidth: f.minImageWidth,
        minImageHeight: f.minImageHeight,
        allowedFileTypes: f.allowedFileTypes,
        defaultValue: f.defaultValue,
        configuration: f.configuration,
        sortOrder: f.sortOrder,
      })),
    };
  } catch {
    return null;
  }
}
