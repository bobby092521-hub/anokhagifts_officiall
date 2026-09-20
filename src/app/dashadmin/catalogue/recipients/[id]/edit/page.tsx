import { notFound } from "next/navigation";
import { requirePermission } from "@/lib/auth/authorize";
import { PERMISSIONS } from "@/lib/auth/types";
import {
  archiveRecipientAction,
  updateRecipientAction,
} from "@/app/actions/admin/catalogue";
import { TaxonomyForm } from "@/components/admin/TaxonomyForm";
import { prisma } from "@/lib/db/prisma";

type Props = { params: Promise<{ id: string }> };

export default async function EditRecipientPage({ params }: Props) {
  await requirePermission(PERMISSIONS.CATALOGUE_RECIPIENT_MANAGE);
  const { id } = await params;
  const row = await prisma.recipient.findUnique({ where: { id } });
  if (!row) notFound();

  return (
    <TaxonomyForm
      title={`Edit · ${row.name}`}
      action={updateRecipientAction}
      archiveAction={archiveRecipientAction}
      imageFolder="recipients"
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
