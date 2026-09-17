# Phase 5 — Template Versioning

## Codes

Each row has unique `code` = `{familyCode}_V{version}` (example: `DEV_FRAME_V1`, `DEV_FRAME_V2`).

`familyCode` groups versions (example: `DEV_FRAME`).

## Status lifecycle

```
DRAFT → PUBLISHED → RETIRED
```

| Status | Editable fields | Storefront |
| --- | --- | --- |
| `DRAFT` | Yes | Hidden |
| `PUBLISHED` | Immutable (except retire) | Visible when bound + `isActive` |
| `RETIRED` | Immutable | Hidden |

## Operations

- **Publish:** sets `publishedAt`, audit log `STATUS_CHANGE`
- **Retire:** deactivates template for new carts; existing cart snapshots unchanged
- **Clone published:** copies template + fields to new `DRAFT` with next version number

## Seed families (development)

- `DEV_FRAME_V1` (published), `DEV_FRAME_V2` (draft)
- `DEV_MUG_TEXT_V1` (published, text-only)

Canvas JSON on re-seed is preserved when `preserveCanvasOnUpdate` is used in seed upserts.
