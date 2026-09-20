import { requirePermission } from "@/lib/auth/authorize";
import { PERMISSIONS } from "@/lib/auth/types";
import { createRecipientAction } from "@/app/actions/admin/catalogue";
import { TaxonomyForm } from "@/components/admin/TaxonomyForm";

export default async function NewRecipientPage() {
  await requirePermission(PERMISSIONS.CATALOGUE_RECIPIENT_MANAGE);
  return (
    <TaxonomyForm
      title="New recipient"
      action={createRecipientAction}
      imageFolder="recipients"
    />
  );
}
