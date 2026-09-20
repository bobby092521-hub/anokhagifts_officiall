"use client";

import { useActionState } from "react";
import type { AdminActionState } from "@/lib/admin/action-utils";
import type { MediaFolder } from "@/lib/media/storage";
import { AdminFieldError, AdminFormFeedback } from "@/components/admin/AdminFormFeedback";
import { ImageUploadField } from "@/components/admin/ImageUploadField";
import { Button } from "@/components/ui/Button";
import { SelectField, TextArea, TextField } from "@/components/ui/FormControls";

const STATUS_OPTIONS = [
  { value: "DRAFT", label: "Draft" },
  { value: "ACTIVE", label: "Active" },
  { value: "ARCHIVED", label: "Archived" },
  { value: "OUT_OF_STOCK", label: "Out of stock" },
];

type TaxonomyFormProps = {
  title: string;
  action: (prev: AdminActionState, formData: FormData) => Promise<AdminActionState>;
  archiveAction?: (prev: AdminActionState, formData: FormData) => Promise<AdminActionState>;
  imageFolder: MediaFolder;
  initial?: {
    id?: string;
    name?: string;
    slug?: string;
    description?: string | null;
    imageUrl?: string | null;
    status?: string;
    sortOrder?: number;
    seoTitle?: string | null;
    seoDescription?: string | null;
    parentId?: string | null;
  };
  showSeo?: boolean;
  parentOptions?: Array<{ value: string; label: string }>;
};

const empty: AdminActionState = {};

export function TaxonomyForm({
  title,
  action,
  archiveAction,
  imageFolder,
  initial,
  showSeo = false,
  parentOptions,
}: TaxonomyFormProps) {
  const [state, formAction, pending] = useActionState(action, empty);
  const [archiveState, archiveFormAction, archivePending] = useActionState(
    archiveAction ?? action,
    empty,
  );

  return (
    <div className="space-y-6">
      <h1 className="font-heading text-3xl text-brand-blue">{title}</h1>
      <AdminFormFeedback state={state} />
      <form action={formAction} className="max-w-2xl space-y-4 rounded-brand-lg border border-soft-border bg-white p-6 shadow-brand-sm">
        {initial?.id ? <input type="hidden" name="id" value={initial.id} /> : null}
        <TextField label="Name" name="name" required defaultValue={initial?.name ?? ""} />
        <AdminFieldError state={state} name="name" />
        <TextField
          label="Slug"
          name="slug"
          hint="Leave blank to auto-generate from name."
          defaultValue={initial?.slug ?? ""}
        />
        <TextArea label="Description" name="description" defaultValue={initial?.description ?? ""} />
        <ImageUploadField
          name="imageUrl"
          label="Image"
          folder={imageFolder}
          defaultValue={initial?.imageUrl ?? ""}
        />
        <SelectField
          label="Status"
          name="status"
          options={STATUS_OPTIONS}
          defaultValue={initial?.status ?? "DRAFT"}
        />
        <TextField
          label="Sort order"
          name="sortOrder"
          type="number"
          defaultValue={String(initial?.sortOrder ?? 0)}
        />
        {parentOptions ? (
          <SelectField
            label="Parent category"
            name="parentId"
            options={[{ value: "", label: "None" }, ...parentOptions]}
            defaultValue={initial?.parentId ?? ""}
          />
        ) : null}
        {showSeo ? (
          <>
            <TextField label="SEO title" name="seoTitle" defaultValue={initial?.seoTitle ?? ""} />
            <TextArea
              label="SEO description"
              name="seoDescription"
              defaultValue={initial?.seoDescription ?? ""}
            />
          </>
        ) : null}
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : "Save"}
        </Button>
      </form>
      {initial?.id && archiveAction ? (
        <form action={archiveFormAction} className="max-w-2xl">
          <input type="hidden" name="id" value={initial.id} />
          <AdminFormFeedback state={archiveState} />
          <Button type="submit" variant="outline" disabled={archivePending}>
            {archivePending ? "Archiving…" : "Archive"}
          </Button>
        </form>
      ) : null}
    </div>
  );
}
