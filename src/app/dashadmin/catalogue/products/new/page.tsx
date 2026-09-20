import { requirePermission } from "@/lib/auth/authorize";
import { PERMISSIONS } from "@/lib/auth/types";
import { createProductAction } from "@/app/actions/admin/catalogue";
import { ProductForm } from "@/components/admin/ProductForm";
import { loadTaxonomyOptions } from "@/lib/admin/options";

export default async function NewProductPage() {
  await requirePermission(PERMISSIONS.CATALOGUE_PRODUCT_CREATE);
  const options = await loadTaxonomyOptions();

  return (
    <>
      <ProductForm
        title="New product"
        action={createProductAction}
        categories={options.categories}
        collections={options.collections}
        occasions={options.occasions}
        recipients={options.recipients}
      />
      <p className="mt-6 rounded-brand-md border border-soft-border bg-white px-4 py-3 text-sm text-muted">
        After you create the product, open Edit to upload the main image and up to 6 gallery
        images.
      </p>
    </>
  );
}
