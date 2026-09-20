import { requirePermission } from "@/lib/auth/authorize";
import { PERMISSIONS } from "@/lib/auth/types";
import { createCategoryAction } from "@/app/actions/admin/catalogue";
import { TaxonomyForm } from "@/components/admin/TaxonomyForm";
import { prisma } from "@/lib/db/prisma";

export default async function NewCategoryPage() {
  await requirePermission(PERMISSIONS.CATALOGUE_CATEGORY_MANAGE);
  const categories = await prisma.category.findMany({
    where: { deletedAt: null },
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });

  return (
    <TaxonomyForm
      title="New category"
      action={createCategoryAction}
      imageFolder="category"
      showSeo
      parentOptions={categories.map((c) => ({ value: c.id, label: c.name }))}
    />
  );
}
