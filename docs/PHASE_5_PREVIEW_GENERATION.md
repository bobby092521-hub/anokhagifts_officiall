# Phase 5 — Preview Generation

## Purpose

Representative on-screen preview only — **not** a print-ready production file.

## Pipeline

Implementation sketch: `src/lib/personalization/preview.ts` (Sharp compositing).

1. Load published template canvas config + field layout
2. Resolve IMAGE fields via authorized uploads
3. Render bounded canvas with watermark text “Preview”
4. Persist `PersonalizationPreview` with `sourceDataHash`
5. Require explicit customer approval checkbox (`PREVIEW_APPROVAL_TEXT`) before add-to-cart

## Invalidation

Any personalization JSON change invalidates prior approval (hash mismatch).

## Permissions

Staff preview inspection uses `personalization.preview.view` (future admin tooling).
