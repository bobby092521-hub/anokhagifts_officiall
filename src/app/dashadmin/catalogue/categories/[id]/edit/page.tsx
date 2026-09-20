import { notFound } from "next/navigation";
import { requirePermission } from "@/lib/auth/authorize";
import { PERMISSIONS } from "@/lib/auth/types";
import {
  archiveCategoryAction,
  updateCategoryAction,
} from "@/app/actions/admin/catalogue";
import { TaxonomyForm } from "@/components/admin/TaxonomyForm";
import { prisma } from "@/lib/db/prisma";

type Props = { params: Promise<{ id: string }> };

export default async function EditCategoryPage({ params }: Props) {
  await requirePermission(PERMISSIONS.CATALOGUE_CATEGORY_MANAGE);
  const { id } = await params;
  const category = await prisma.category.findFirst({
    where: { id, deletedAt: null },
  });
  if (!category) notFound();

  const categories = await prisma.category.findMany({
    where: { deletedAt: null, id: { not: id } },
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });

  return (
    <TaxonomyForm
      title={`Edit · ${category.name}`}
      action={updateCategoryAction}
      archiveAction={archiveCategoryAction}
      imageFolder="category"
      showSeo
      parentOptions={categories.map((c) => ({ value: c.id, label: c.name }))}
      initial={{
        id: category.id,
        name: category.name,
        slug: category.slug,
        description: category.description,
        imageUrl: category.imageUrl,
        status: category.status,
        sortOrder: category.sortOrder,
        seoTitle: category.seoTitle,
        seoDescription: category.seoDescription,
        parentId: category.parentId,
      }}
    />
  );
}
