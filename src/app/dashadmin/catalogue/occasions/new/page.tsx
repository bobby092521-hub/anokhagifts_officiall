import { requirePermission } from "@/lib/auth/authorize";
import { PERMISSIONS } from "@/lib/auth/types";
import { createOccasionAction } from "@/app/actions/admin/catalogue";
import { TaxonomyForm } from "@/components/admin/TaxonomyForm";

export default async function NewOccasionPage() {
  await requirePermission(PERMISSIONS.CATALOGUE_OCCASION_MANAGE);
  return (
    <TaxonomyForm title="New occasion" action={createOccasionAction} imageFolder="occasions" />
  );
}
