"use client";

import { useActionState, useRef } from "react";
import {
  clearProductImageSlotAction,
  saveProductImageSlotAction,
} from "@/app/actions/admin/catalogue";
import type { AdminActionState } from "@/lib/admin/action-utils";
import { AdminFormFeedback } from "@/components/admin/AdminFormFeedback";
import { Button } from "@/components/ui/Button";

const empty: AdminActionState = {};
const GALLERY_SLOTS = [1, 2, 3, 4, 5, 6] as const;

type MediaRow = {
  id: string;
  url: string;
  altText: string | null;
  isPrimary: boolean;
  sortOrder: number;
};

function resolveSlots(media: MediaRow[]) {
  const primary =
    media.find((m) => m.isPrimary) ??
    media.find((m) => m.sortOrder === 0) ??
    null;
  const rest = media
    .filter((m) => !primary || m.id !== primary.id)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const gallery: Array<MediaRow | null> = [null, null, null, null, null, null];
  for (const item of rest) {
    if (item.sortOrder >= 1 && item.sortOrder <= 6 && !gallery[item.sortOrder - 1]) {
      gallery[item.sortOrder - 1] = item;
    }
  }
  const placed = new Set(
    gallery.filter((item): item is MediaRow => Boolean(item)).map((item) => item.id),
  );
  const leftovers = rest.filter((item) => !placed.has(item.id));
  for (let i = 0; i < gallery.length; i++) {
    if (!gallery[i] && leftovers.length) {
      gallery[i] = leftovers.shift()!;
    }
  }
  return { primary, gallery };
}

function SlotUploadForm({
  productId,
  slot,
  label,
  current,
  large,
}: {
  productId: string;
  slot: string;
  label: string;
  current: MediaRow | null;
  large?: boolean;
}) {
  const [saveState, saveAction, savePending] = useActionState(
    saveProductImageSlotAction,
    empty,
  );
  const [clearState, clearAction, clearPending] = useActionState(
    clearProductImageSlotAction,
    empty,
  );
  const fileRef = useRef<HTMLInputElement>(null);

  return (
    <div
      className={`rounded-brand-md border border-soft-border bg-warm-ivory-deep/20 p-3 ${
        large ? "sm:col-span-2" : ""
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-semibold text-charcoal">{label}</p>
        {current?.isPrimary ? (
          <span className="rounded-full bg-brand-blue/10 px-2 py-0.5 text-[0.65rem] font-bold uppercase tracking-wide text-brand-blue">
            Main
          </span>
        ) : null}
      </div>
      <div
        className={`mt-3 overflow-hidden rounded-brand-sm border border-soft-border bg-white ${
          large ? "aspect-[4/3] max-h-56" : "aspect-square"
        }`}
      >
        {current ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={current.url} alt={current.altText ?? label} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full min-h-24 items-center justify-center text-xs text-muted">
            No image
          </div>
        )}
      </div>
      <AdminFormFeedback state={saveState} />
      <AdminFormFeedback state={clearState} />
      <form action={saveAction} className="mt-3 space-y-2">
        <input type="hidden" name="productId" value={productId} />
        <input type="hidden" name="slot" value={slot} />
        <input
          ref={fileRef}
          type="file"
          name="file"
          accept="image/jpeg,image/png,image/webp"
          required
          className="block w-full text-xs file:mr-2 file:rounded-brand-sm file:border-0 file:bg-brand-blue file:px-2 file:py-1.5 file:text-xs file:font-semibold file:text-white"
        />
        <Button type="submit" size="sm" disabled={savePending} className="w-full">
          {savePending ? "Uploading…" : current ? "Replace" : "Upload"}
        </Button>
      </form>
      {current ? (
        <form action={clearAction} className="mt-2">
          <input type="hidden" name="productId" value={productId} />
          <input type="hidden" name="mediaId" value={current.id} />
          <Button
            type="submit"
            size="sm"
            variant="outline"
            disabled={clearPending}
            className="w-full"
          >
            Remove
          </Button>
        </form>
      ) : null}
    </div>
  );
}

export function ProductImageSlots({
  productId,
  media,
}: {
  productId: string;
  media: MediaRow[];
}) {
  const { primary, gallery } = resolveSlots(media);

  return (
    <section className="space-y-4 rounded-brand-lg border border-soft-border bg-white p-6 shadow-brand-sm">
      <div>
        <h2 className="font-heading text-xl text-brand-blue">Product images</h2>
        <p className="mt-1 text-sm text-muted">
          Upload 1 main image and up to 6 gallery images. Gallery tiles appear under the main
          photo on the product page; hovering a tile switches the main view.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <SlotUploadForm
          productId={productId}
          slot="main"
          label="Main image"
          current={primary}
          large
        />
        {GALLERY_SLOTS.map((slot, index) => (
          <SlotUploadForm
            key={slot}
            productId={productId}
            slot={String(slot)}
            label={`Gallery image ${slot}`}
            current={gallery[index] ?? null}
          />
        ))}
      </div>
    </section>
  );
}
