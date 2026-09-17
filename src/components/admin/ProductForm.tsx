"use client";

import { useActionState } from "react";
import type { AdminActionState } from "@/lib/admin/action-utils";
import { AdminFieldError, AdminFormFeedback } from "@/components/admin/AdminFormFeedback";
import { Button } from "@/components/ui/Button";
import { SelectField, TextArea, TextField } from "@/components/ui/FormControls";

const empty: AdminActionState = {};

type Option = { id: string; name: string };

type ProductFormProps = {
  action: (prev: AdminActionState, formData: FormData) => Promise<AdminActionState>;
  initial?: {
    id: string;
    name: string;
    slug: string;
    shortDescription: string | null;
    description: string | null;
    productType: string;
    status: string;
    basePrice: string;
    compareAtPrice: string | null;
    costPrice: string | null;
    taxPercentage: string;
    hsnCode: string | null;
    isPersonalizable: boolean;
    isMadeToOrder: boolean;
    isFeatured: boolean;
    seoTitle: string | null;
    seoDescription: string | null;
    categoryIds: string[];
    collectionIds: string[];
    occasionIds: string[];
    recipientIds: string[];
  };
  categories: Option[];
  collections: Option[];
  occasions: Option[];
  recipients: Option[];
  title: string;
};

function CheckboxField({
  label,
  name,
  defaultChecked,
}: {
  label: string;
  name: string;
  defaultChecked?: boolean;
}) {
  return (
    <label className="flex items-center gap-2 text-sm font-medium text-charcoal">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="size-4 rounded" />
      {label}
    </label>
  );
}

function MultiCheck({
  label,
  options,
  selected,
  fieldName,
}: {
  label: string;
  options: Option[];
  selected: string[];
  fieldName: string;
}) {
  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-semibold text-charcoal">{label}</legend>
      <div className="grid gap-2 sm:grid-cols-2">
        {options.map((opt) => (
          <label key={opt.id} className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name={`_${fieldName}`}
              value={opt.id}
              defaultChecked={selected.includes(opt.id)}
              className="size-4 rounded"
              onChange={(e) => {
                const hidden = document.getElementById(fieldName) as HTMLInputElement | null;
                if (!hidden) return;
                const current = hidden.value.split(",").filter(Boolean);
                if (e.target.checked) {
                  if (!current.includes(opt.id)) current.push(opt.id);
                } else {
                  const idx = current.indexOf(opt.id);
                  if (idx >= 0) current.splice(idx, 1);
                }
                hidden.value = current.join(",");
              }}
            />
            {opt.name}
          </label>
        ))}
      </div>
      <input type="hidden" id={fieldName} name={fieldName} defaultValue={selected.join(",")} />
    </fieldset>
  );
}

export function ProductForm({
  action,
  initial,
  categories,
  collections,
  occasions,
  recipients,
  title,
}: ProductFormProps) {
  const [state, formAction, pending] = useActionState(action, empty);

  return (
    <div className="space-y-6">
      <h1 className="font-heading text-3xl text-brand-blue">{title}</h1>
      <AdminFormFeedback state={state} />
      <form
        action={formAction}
        className="max-w-3xl space-y-4 rounded-brand-lg border border-soft-border bg-white p-6 shadow-brand-sm"
      >
        {initial?.id ? <input type="hidden" name="id" value={initial.id} /> : null}
        <TextField label="Name" name="name" required defaultValue={initial?.name ?? ""} />
        <AdminFieldError state={state} name="name" />
        <TextField label="Slug" name="slug" defaultValue={initial?.slug ?? ""} />
        <TextArea
          label="Short description"
          name="shortDescription"
          defaultValue={initial?.shortDescription ?? ""}
        />
        <TextArea label="Description" name="description" defaultValue={initial?.description ?? ""} />
        <SelectField
          label="Product type"
          name="productType"
          options={[
            { value: "STANDARD", label: "Standard" },
            { value: "PERSONALIZED", label: "Personalized" },
            { value: "BUNDLE", label: "Bundle" },
            { value: "DIGITAL", label: "Digital" },
            { value: "SERVICE", label: "Service" },
          ]}
          defaultValue={initial?.productType ?? "STANDARD"}
        />
        <SelectField
          label="Status"
          name="status"
          options={[
            { value: "DRAFT", label: "Draft" },
            { value: "ACTIVE", label: "Active" },
            { value: "ARCHIVED", label: "Archived" },
            { value: "OUT_OF_STOCK", label: "Out of stock" },
          ]}
          defaultValue={initial?.status ?? "DRAFT"}
        />
        <div className="grid gap-4 sm:grid-cols-3">
          <TextField label="Base price (₹)" name="basePrice" required defaultValue={initial?.basePrice ?? ""} />
          <TextField
            label="Compare at"
            name="compareAtPrice"
            defaultValue={initial?.compareAtPrice ?? ""}
          />
          <TextField label="Cost price" name="costPrice" defaultValue={initial?.costPrice ?? ""} />
        </div>
        <AdminFieldError state={state} name="basePrice" />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Tax %" name="taxPercentage" defaultValue={initial?.taxPercentage ?? "0"} />
          <TextField label="HSN code" name="hsnCode" defaultValue={initial?.hsnCode ?? ""} />
        </div>
        <div className="flex flex-wrap gap-4">
          <CheckboxField label="Personalizable" name="isPersonalizable" defaultChecked={initial?.isPersonalizable} />
          <CheckboxField label="Made to order" name="isMadeToOrder" defaultChecked={initial?.isMadeToOrder} />
          <CheckboxField label="Featured" name="isFeatured" defaultChecked={initial?.isFeatured} />
        </div>
        <MultiCheck label="Categories" fieldName="categoryIds" options={categories} selected={initial?.categoryIds ?? []} />
        <MultiCheck label="Collections" fieldName="collectionIds" options={collections} selected={initial?.collectionIds ?? []} />
        <MultiCheck label="Occasions" fieldName="occasionIds" options={occasions} selected={initial?.occasionIds ?? []} />
        <MultiCheck label="Recipients" fieldName="recipientIds" options={recipients} selected={initial?.recipientIds ?? []} />
        <TextField label="SEO title" name="seoTitle" defaultValue={initial?.seoTitle ?? ""} />
        <TextArea label="SEO description" name="seoDescription" defaultValue={initial?.seoDescription ?? ""} />
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : "Save product"}
        </Button>
      </form>
    </div>
  );
}
