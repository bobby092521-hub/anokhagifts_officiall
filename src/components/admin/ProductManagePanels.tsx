"use client";

import { useActionState } from "react";
import {
  adjustInventoryAction,
  createProductMediaAction,
  deactivateVariantAction,
  setPrimaryProductMediaAction,
  uploadProductMediaAction,
  upsertVariantAction,
} from "@/app/actions/admin/catalogue";
import type { AdminActionState } from "@/lib/admin/action-utils";
import { AdminFormFeedback } from "@/components/admin/AdminFormFeedback";
import { Button } from "@/components/ui/Button";
import { SelectField, TextField } from "@/components/ui/FormControls";
import { decimalToString } from "@/lib/money";

const empty: AdminActionState = {};

type VariantRow = {
  id: string;
  sku: string;
  name: string;
  price: { toFixed: (d: number) => string };
  inventoryQuantity: number;
  isActive: boolean;
};

type MediaRow = {
  id: string;
  url: string;
  altText: string | null;
  isPrimary: boolean;
  sortOrder: number;
};

export function ProductManagePanels({
  productId,
  variants,
  media,
}: {
  productId: string;
  variants: VariantRow[];
  media: MediaRow[];
}) {
  const [variantState, variantAction, variantPending] = useActionState(upsertVariantAction, empty);
  const [inventoryState, inventoryAction, inventoryPending] = useActionState(adjustInventoryAction, empty);
  const [mediaState, mediaAction, mediaPending] = useActionState(createProductMediaAction, empty);
  const [uploadState, uploadAction, uploadPending] = useActionState(uploadProductMediaAction, empty);
  const [deactivateState, deactivateAction] = useActionState(deactivateVariantAction, empty);
  const [primaryState, primaryAction] = useActionState(setPrimaryProductMediaAction, empty);

  return (
    <div className="mt-10 grid gap-8 lg:grid-cols-2">
      <section className="space-y-4 rounded-brand-lg border border-soft-border bg-white p-6 shadow-brand-sm">
        <h2 className="font-heading text-xl text-brand-blue">Variants</h2>
        <AdminFormFeedback state={variantState} />
        <form action={variantAction} className="space-y-3">
          <input type="hidden" name="productId" value={productId} />
          <TextField label="SKU" name="sku" required />
          <TextField label="Variant name" name="name" required />
          <TextField label="Price (₹)" name="price" required />
          <TextField label="Initial stock" name="inventoryQuantity" type="number" defaultValue="0" />
          <SelectField
            label="Inventory policy"
            name="inventoryPolicy"
            options={[
              { value: "DENY", label: "Deny oversell" },
              { value: "CONTINUE", label: "Continue selling" },
            ]}
          />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="isActive" defaultChecked className="size-4 rounded" />
            Active
          </label>
          <Button type="submit" size="sm" disabled={variantPending}>
            Add variant
          </Button>
        </form>
        <ul className="divide-y divide-soft-border text-sm">
          {variants.map((v) => (
            <li key={v.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
              <div>
                <p className="font-semibold">{v.name}</p>
                <p className="text-muted">
                  {v.sku} · ₹{decimalToString(v.price)} · Stock {v.inventoryQuantity}
                  {!v.isActive ? " · inactive" : ""}
                </p>
              </div>
              {v.isActive ? (
                <form action={deactivateAction}>
                  <input type="hidden" name="variantId" value={v.id} />
                  <Button type="submit" variant="outline" size="sm">
                    Deactivate
                  </Button>
                </form>
              ) : null}
            </li>
          ))}
        </ul>
        <AdminFormFeedback state={deactivateState} />
        {variants[0] ? (
          <form action={inventoryAction} className="space-y-3 border-t border-soft-border pt-4">
            <h3 className="font-semibold text-charcoal">Adjust inventory</h3>
            <AdminFormFeedback state={inventoryState} />
            <SelectField
              label="Variant"
              name="variantId"
              options={variants.map((v) => ({ value: v.id, label: `${v.sku} (${v.inventoryQuantity})` }))}
            />
            <TextField label="Adjustment (+/-)" name="adjustmentQuantity" type="number" required />
            <TextField label="Reason" name="reason" required />
            <TextField label="Note" name="note" />
            <Button type="submit" size="sm" disabled={inventoryPending}>
              Apply adjustment
            </Button>
          </form>
        ) : null}
      </section>

      <section className="space-y-4 rounded-brand-lg border border-soft-border bg-white p-6 shadow-brand-sm">
        <h2 className="font-heading text-xl text-brand-blue">Media</h2>
        <AdminFormFeedback state={mediaState} />
        <form action={mediaAction} className="space-y-3">
          <input type="hidden" name="productId" value={productId} />
          <TextField label="Image URL" name="url" required />
          <TextField label="Alt text" name="altText" />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="isPrimary" className="size-4 rounded" />
            Set as primary
          </label>
          <Button type="submit" size="sm" disabled={mediaPending}>
            Add media URL
          </Button>
        </form>
        <AdminFormFeedback state={uploadState} />
        <form action={uploadAction} className="space-y-3 border-t border-soft-border pt-4">
          <input type="hidden" name="productId" value={productId} />
          <label className="block space-y-2 text-sm font-semibold text-charcoal">
            Upload image (JPEG/PNG/WebP, max 5MB)
            <input type="file" name="file" accept="image/jpeg,image/png,image/webp" className="block w-full text-sm" />
          </label>
          <Button type="submit" size="sm" variant="outline" disabled={uploadPending}>
            Upload
          </Button>
        </form>
        <AdminFormFeedback state={primaryState} />
        <ul className="divide-y divide-soft-border text-sm">
          {media.map((m) => (
            <li key={m.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
              <div>
                <p className="font-semibold">{m.altText ?? m.url}</p>
                <p className="truncate text-muted">{m.url}</p>
              </div>
              {!m.isPrimary ? (
                <form action={primaryAction}>
                  <input type="hidden" name="productId" value={productId} />
                  <input type="hidden" name="mediaId" value={m.id} />
                  <Button type="submit" variant="outline" size="sm">
                    Make primary
                  </Button>
                </form>
              ) : (
                <span className="text-xs font-semibold uppercase text-brand-blue">Primary</span>
              )}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
