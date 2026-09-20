import { requirePermission } from "@/lib/auth/authorize";
import { PERMISSIONS } from "@/lib/auth/types";
import { createCollectionAction } from "@/app/actions/admin/catalogue";
import { TaxonomyForm } from "@/components/admin/TaxonomyForm";

export default async function NewCollectionPage() {
  await requirePermission(PERMISSIONS.CATALOGUE_COLLECTION_MANAGE);
  return (
    <TaxonomyForm
      title="New collection"
      action={createCollectionAction}
      imageFolder="collections"
      showSeo
    />
  );
}
