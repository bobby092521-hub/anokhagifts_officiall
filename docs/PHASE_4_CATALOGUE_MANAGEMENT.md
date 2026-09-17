# Phase 4 — Catalogue Management

## Coverage

- Products: list (search/filter/pagination), create, edit, status/archive
- Variants: upsert, deactivate
- Inventory: transactional adjustments with `InventoryAdjustment` history
- Categories / collections / occasions / recipients: CRUD + deactivate; category parent cycle prevention
- Product media: URL records + local upload via `MediaStorage`

## Validation

Zod schemas in `src/lib/validation/catalogue.ts` — explicit field maps, unique slug/publicCode/SKU handled in actions with safe errors.

## Authorization

`assertPermission` per mutation (`catalogue.*`, `inventory.adjust`).

## Cache

`revalidateCatalogueEntity` → tags + paths (`src/lib/admin/revalidate.ts`).
