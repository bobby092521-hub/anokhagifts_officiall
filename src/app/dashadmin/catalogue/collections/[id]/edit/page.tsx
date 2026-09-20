import { notFound } from "next/navigation";
import { requirePermission } from "@/lib/auth/authorize";
import { PERMISSIONS } from "@/lib/auth/types";
import {
  archiveCollectionAction,
  updateCollectionAction,
} from "@/app/actions/admin/catalogue";
import { TaxonomyForm } from "@/components/admin/TaxonomyForm";
import { prisma } from "@/lib/db/prisma";

type Props = { params: Promise<{ id: string }> };

export default async function EditCollectionPage({ params }: Props) {
  await requirePermission(PERMISSIONS.CATALOGUE_COLLECTION_MANAGE);
  const { id } = await params;
  const row = await prisma.collection.findFirst({ where: { id, deletedAt: null } });
  if (!row) notFound();

  return (
    <TaxonomyForm
      title={`Edit · ${row.name}`}
      action={updateCollectionAction}
      archiveAction={archiveCollectionAction}
      imageFolder="collections"
      showSeo
      initial={{
        id: row.id,
        name: row.name,
        slug: row.slug,
        description: row.description,
        imageUrl: row.imageUrl,
        status: row.status,
        sortOrder: row.sortOrder,
        seoTitle: row.seoTitle,
        seoDescription: row.seoDescription,
      }}
    />
  );
}
