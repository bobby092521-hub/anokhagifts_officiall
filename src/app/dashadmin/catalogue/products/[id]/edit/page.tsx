import { notFound } from "next/navigation";
import { requirePermission } from "@/lib/auth/authorize";
import { PERMISSIONS } from "@/lib/auth/types";
import { updateProductAction } from "@/app/actions/admin/catalogue";
import { ProductForm } from "@/components/admin/ProductForm";
import { ProductManagePanels } from "@/components/admin/ProductManagePanels";
import { loadTaxonomyOptions } from "@/lib/admin/options";
import { prisma } from "@/lib/db/prisma";
import { decimalToString } from "@/lib/money";

type Props = { params: Promise<{ id: string }> };

export default async function EditProductPage({ params }: Props) {
  await requirePermission(PERMISSIONS.CATALOGUE_PRODUCT_UPDATE);
  const { id } = await params;

  const product = await prisma.product.findFirst({
    where: { id, deletedAt: null },
    include: {
      categories: { select: { categoryId: true } },
      collections: { select: { collectionId: true } },
      occasions: { select: { occasionId: true } },
      recipients: { select: { recipientId: true } },
      variants: { orderBy: { sortOrder: "asc" } },
      media: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] },
    },
  });
  if (!product) notFound();

  const options = await loadTaxonomyOptions();

  return (
    <>
      <ProductForm
        title={`Edit · ${product.name}`}
        action={updateProductAction}
        categories={options.categories}
        collections={options.collections}
        occasions={options.occasions}
        recipients={options.recipients}
        initial={{
          id: product.id,
          name: product.name,
          slug: product.slug,
          shortDescription: product.shortDescription,
          description: product.description,
          productType: product.productType,
          status: product.status,
          basePrice: decimalToString(product.basePrice) ?? "",
          compareAtPrice: decimalToString(product.compareAtPrice),
          costPrice: decimalToString(product.costPrice),
          taxPercentage: decimalToString(product.taxPercentage) ?? "0",
          hsnCode: product.hsnCode,
          isPersonalizable: product.isPersonalizable,
          isMadeToOrder: product.isMadeToOrder,
          isFeatured: product.isFeatured,
          seoTitle: product.seoTitle,
          seoDescription: product.seoDescription,
          categoryIds: product.categories.map((c) => c.categoryId),
          collectionIds: product.collections.map((c) => c.collectionId),
          occasionIds: product.occasions.map((o) => o.occasionId),
          recipientIds: product.recipients.map((r) => r.recipientId),
        }}
      />
      <ProductManagePanels
        productId={product.id}
        variants={product.variants}
        media={product.media}
      />
    </>
  );
}
