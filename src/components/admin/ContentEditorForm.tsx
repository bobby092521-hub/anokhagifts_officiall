"use client";

import { useActionState } from "react";
import type { AdminActionState } from "@/lib/admin/action-utils";
import { AdminFieldError, AdminFormFeedback } from "@/components/admin/AdminFormFeedback";
import { ImageUploadField } from "@/components/admin/ImageUploadField";
import { Button } from "@/components/ui/Button";
import { SelectField, TextArea, TextField } from "@/components/ui/FormControls";

const CONTENT_STATUS = [
  { value: "DRAFT", label: "Draft" },
  { value: "PUBLISHED", label: "Published" },
  { value: "SCHEDULED", label: "Scheduled" },
  { value: "ARCHIVED", label: "Archived" },
];

const empty: AdminActionState = {};

type ContentEditorFormProps = {
  kind: "banner" | "page" | "blog";
  title: string;
  action: (prev: AdminActionState, formData: FormData) => Promise<AdminActionState>;
  archiveAction?: (prev: AdminActionState, formData: FormData) => Promise<AdminActionState>;
  initial?: Record<string, string | number | null | undefined>;
};

export function ContentEditorForm({
  kind,
  title,
  action,
  archiveAction,
  initial,
}: ContentEditorFormProps) {
  const [state, formAction, pending] = useActionState(action, empty);
  const [archiveState, archiveFormAction, archivePending] = useActionState(
    archiveAction ?? action,
    empty,
  );

  const id = initial?.id as string | undefined;

  return (
    <div className="space-y-6">
      <h1 className="font-heading text-3xl text-brand-blue">{title}</h1>
      <AdminFormFeedback state={state} />
      <form
        action={formAction}
        className="max-w-3xl space-y-4 rounded-brand-lg border border-soft-border bg-white p-6 shadow-brand-sm"
      >
        {id ? <input type="hidden" name="id" value={id} /> : null}
        <TextField label="Title" name="title" required defaultValue={String(initial?.title ?? "")} />
        <AdminFieldError state={state} name="title" />
        {(kind === "page" || kind === "blog") && (
          <>
            <TextField label="Slug" name="slug" defaultValue={String(initial?.slug ?? "")} />
            {kind === "blog" ? (
              <TextArea label="Excerpt" name="excerpt" defaultValue={String(initial?.excerpt ?? "")} />
            ) : null}
            <TextArea
              label="Content"
              name="content"
              required
              rows={kind === "page" ? 22 : 14}
              className={
                kind === "page" || kind === "blog"
                  ? "min-h-72 font-mono text-sm"
                  : undefined
              }
              hint={
                kind === "page" || kind === "blog"
                  ? "HTML is supported. The storefront renders formatted HTML from this field."
                  : undefined
              }
              defaultValue={String(initial?.content ?? "")}
            />
            {kind === "blog" ? (
              <ImageUploadField
                name="featuredImage"
                label="Featured image"
                folder="blog"
                defaultValue={String(initial?.featuredImage ?? "")}
              />
            ) : null}
          </>
        )}
        {kind === "banner" && (
          <>
            <TextField label="Subtitle" name="subtitle" defaultValue={String(initial?.subtitle ?? "")} />
            <ImageUploadField
              name="desktopImageUrl"
              label="Desktop image"
              folder="banner"
              defaultValue={String(initial?.desktopImageUrl ?? "")}
            />
            <ImageUploadField
              name="mobileImageUrl"
              label="Mobile image"
              folder="banner"
              defaultValue={String(initial?.mobileImageUrl ?? "")}
            />
            <TextField label="CTA label" name="ctaLabel" defaultValue={String(initial?.ctaLabel ?? "")} />
            <TextField label="CTA URL" name="ctaUrl" defaultValue={String(initial?.ctaUrl ?? "")} />
            <AdminFieldError state={state} name="ctaUrl" />
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField
                label="Starts at"
                name="startsAt"
                type="datetime-local"
                defaultValue={String(initial?.startsAt ?? "")}
              />
              <TextField
                label="Ends at"
                name="endsAt"
                type="datetime-local"
                defaultValue={String(initial?.endsAt ?? "")}
              />
            </div>
          </>
        )}
        <SelectField
          label="Status"
          name="status"
          options={CONTENT_STATUS}
          defaultValue={String(initial?.status ?? "DRAFT")}
        />
        {kind === "banner" ? (
          <TextField
            label="Sort order"
            name="sortOrder"
            type="number"
            defaultValue={String(initial?.sortOrder ?? 0)}
          />
        ) : null}
        <TextField label="SEO title" name="seoTitle" defaultValue={String(initial?.seoTitle ?? "")} />
        <TextArea
          label="SEO description"
          name="seoDescription"
          defaultValue={String(initial?.seoDescription ?? "")}
        />
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : "Save"}
        </Button>
      </form>
      {id && archiveAction ? (
        <form action={archiveFormAction}>
          <input type="hidden" name="id" value={id} />
          <AdminFormFeedback state={archiveState} />
          <Button type="submit" variant="outline" disabled={archivePending}>
            {archivePending ? "Archiving…" : "Archive"}
          </Button>
        </form>
      ) : null}
    </div>
  );
}
