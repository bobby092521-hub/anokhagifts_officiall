# Phase 5 — Personalization Architecture

## Models

- `PersonalizationTemplate` — canvas + charge + versioning (`familyCode`, `status`, `version`)
- `PersonalizationField` — typed inputs (TEXT, IMAGE, etc.)
- `ProductPersonalizationTemplate` — binds template to product/variant
- `PersonalizationUpload` — private customer images
- `PersonalizationPreview` — server-generated preview artifacts

## Storefront resolution

`getPublishedTemplateForProduct()` returns the default binding whose template is `PUBLISHED` and `isActive`.

## Admin

Dashadmin routes under `/dashadmin/personalization/templates` manage draft/publish/retire lifecycle. See `PHASE_5_TEMPLATE_VERSIONING.md`.

## Storage

Public catalogue media: `storage/uploads/` via `/api/media`.
Personalization uploads: `storage/uploads/personalization/` (private — not public CDN).
