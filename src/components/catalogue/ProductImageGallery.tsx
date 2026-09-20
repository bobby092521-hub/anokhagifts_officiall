"use client";

import { useState } from "react";
import { SafeImage } from "@/components/catalogue/SafeImage";
import { cn } from "@/lib/utils";

export type GalleryImage = {
  id: string;
  url: string;
  altText: string | null;
  isPrimary: boolean;
};

export function ProductImageGallery({
  images,
  productName,
}: {
  images: GalleryImage[];
  productName: string;
}) {
  const ordered = [...images].sort((a, b) => {
    if (a.isPrimary !== b.isPrimary) return a.isPrimary ? -1 : 1;
    return 0;
  });
  const [activeId, setActiveId] = useState(ordered[0]?.id ?? "");
  const active = ordered.find((img) => img.id === activeId) ?? ordered[0];

  if (!ordered.length || !active) {
    return (
      <div className="relative aspect-square overflow-hidden rounded-brand-xl border border-soft-border bg-warm-ivory-deep">
        <SafeImage
          src={null}
          alt={productName}
          fill
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover"
          priority
        />
      </div>
    );
  }

  const thumbs = ordered.slice(0, 7);

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
      {thumbs.length > 1 ? (
        <div
          className="flex gap-2 overflow-x-auto pb-1 sm:w-[4.75rem] sm:flex-col sm:overflow-visible sm:pb-0"
          role="listbox"
          aria-label="Product images"
        >
          {thumbs.map((item, index) => {
            const selected = item.id === active.id;
            return (
              <button
                key={item.id}
                type="button"
                role="option"
                aria-selected={selected}
                aria-label={`View image ${index + 1}`}
                onMouseEnter={() => setActiveId(item.id)}
                onFocus={() => setActiveId(item.id)}
                onClick={() => setActiveId(item.id)}
                className={cn(
                  "relative h-16 w-16 shrink-0 overflow-hidden rounded-brand-md border bg-white transition duration-200",
                  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue",
                  selected
                    ? "border-brand-blue shadow-[0_0_0_2px_color-mix(in_srgb,var(--brand-blue)_35%,transparent)]"
                    : "border-soft-border hover:border-brand-gold",
                )}
              >
                <SafeImage
                  src={item.url}
                  alt={item.altText ?? `${productName} thumbnail ${index + 1}`}
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              </button>
            );
          })}
        </div>
      ) : null}

      <div className="relative min-w-0 flex-1 overflow-hidden rounded-brand-xl border border-soft-border bg-gradient-to-br from-warm-ivory-deep via-white to-warm-ivory">
        <div className="relative aspect-square">
          <SafeImage
            key={active.id}
            src={active.url}
            alt={active.altText ?? productName}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover transition-opacity duration-300"
          />
        </div>
        {thumbs.length > 1 ? (
          <p className="pointer-events-none absolute bottom-3 right-3 rounded-full bg-surface-deep/70 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">
            {thumbs.findIndex((t) => t.id === active.id) + 1} / {thumbs.length}
          </p>
        ) : null}
      </div>
    </div>
  );
}
