"use client";

import { useActionState } from "react";
import {
  adjustInventoryAction,
  deactivateVariantAction,
  upsertVariantAction,
} from "@/app/actions/admin/catalogue";
import type { AdminActionState } from "@/lib/admin/action-utils";
import { AdminFormFeedback } from "@/components/admin/AdminFormFeedback";
import { ProductImageSlots } from "@/components/admin/ProductImageSlots";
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
  const [deactivateState, deactivateAction] = useActionState(deactivateVariantAction, empty);

  return (
    <div className="mt-10 space-y-8">
      <ProductImageSlots productId={productId} media={media} />

      <section className="space-y-4 rounded-brand-lg border border-soft-border bg-white p-6 shadow-brand-sm">
        <h2 className="font-heading text-xl text-brand-blue">Variants</h2>
        <AdminFormFeedback state={variantState} />
        <form action={variantAction} className="grid gap-3 md:grid-cols-2">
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
          <label className="flex items-center gap-2 self-end text-sm md:pb-2">
            <input type="checkbox" name="isActive" defaultChecked className="size-4 rounded" />
            Active
          </label>
          <div className="md:col-span-2">
            <Button type="submit" size="sm" disabled={variantPending}>
              Add variant
            </Button>
          </div>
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
              options={variants.map((v) => ({
                value: v.id,
                label: `${v.sku} (${v.inventoryQuantity})`,
              }))}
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
    </div>
  );
}
