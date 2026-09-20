"use client";

import { useState, useTransition } from "react";
import { uploadAdminMediaAction } from "@/app/actions/admin/media";
import type { MediaFolder } from "@/lib/media/storage";
import { TextField } from "@/components/ui/FormControls";

type Props = {
  name: string;
  label: string;
  folder: MediaFolder;
  defaultValue?: string | null;
  hint?: string;
};

export function ImageUploadField({
  name,
  label,
  folder,
  defaultValue = "",
  hint = "JPEG, PNG or WebP · max 5MB. Upload fills the URL automatically.",
}: Props) {
  const [url, setUrl] = useState(defaultValue ?? "");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function onFileChange(fileList: FileList | null) {
    const file = fileList?.[0];
    if (!file) return;
    setError(null);
    const body = new FormData();
    body.set("folder", folder);
    body.set("file", file);
    startTransition(async () => {
      const result = await uploadAdminMediaAction(body);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setUrl(result.publicUrl);
    });
  }

  return (
    <div className="space-y-3 rounded-brand-md border border-soft-border bg-warm-ivory-deep/30 p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-charcoal">{label}</p>
          <p className="mt-1 text-xs text-muted">{hint}</p>
          <p className="mt-1 text-xs text-muted">
            Saves under <code className="rounded bg-white px-1">uploads/{folder}/</code>
          </p>
        </div>
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={url}
            alt=""
            className="h-20 w-20 rounded-brand-sm border border-soft-border object-cover bg-white"
          />
        ) : null}
      </div>
      <label className="block space-y-2 text-sm font-medium text-charcoal">
        Upload image
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          disabled={pending}
          onChange={(e) => onFileChange(e.target.files)}
          className="block w-full text-sm file:mr-3 file:rounded-brand-sm file:border-0 file:bg-brand-blue file:px-3 file:py-2 file:text-sm file:font-semibold file:text-white"
        />
      </label>
      {pending ? <p className="text-sm text-muted">Uploading…</p> : null}
      {error ? <p className="text-sm text-error">{error}</p> : null}
      <TextField
        label={`${label} URL`}
        name={name}
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        hint="You can also paste a URL. Uploaded files use /api/media/…"
      />
    </div>
  );
}
