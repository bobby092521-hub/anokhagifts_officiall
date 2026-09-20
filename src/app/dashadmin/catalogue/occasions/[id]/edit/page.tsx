import { notFound } from "next/navigation";
import { requirePermission } from "@/lib/auth/authorize";
import { PERMISSIONS } from "@/lib/auth/types";
import {
  archiveOccasionAction,
  updateOccasionAction,
} from "@/app/actions/admin/catalogue";
import { TaxonomyForm } from "@/components/admin/TaxonomyForm";
import { prisma } from "@/lib/db/prisma";

type Props = { params: Promise<{ id: string }> };

export default async function EditOccasionPage({ params }: Props) {
  await requirePermission(PERMISSIONS.CATALOGUE_OCCASION_MANAGE);
  const { id } = await params;
  const row = await prisma.occasion.findUnique({ where: { id } });
  if (!row) notFound();

  return (
    <TaxonomyForm
      title={`Edit · ${row.name}`}
      action={updateOccasionAction}
      archiveAction={archiveOccasionAction}
      imageFolder="occasions"
      initial={{
        id: row.id,
        name: row.name,
        slug: row.slug,
        description: row.description,
        imageUrl: row.imageUrl,
        status: row.status,
        sortOrder: row.sortOrder,
      }}
    />
  );
}
