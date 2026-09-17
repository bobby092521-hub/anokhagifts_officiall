# Phase 4 — Content Management

## Entities

- Banners (scheduling, CTA URL scheme checks)
- CMS Pages (draft/published)
- Blog posts (draft/scheduled/published)
- Public site settings (allowlisted keys only)

## Safety

- `javascript:` / `data:` CTA URLs rejected
- Draft/scheduled content remains private on storefront queries (Phase 3 rules preserved)
- Mutations audited + revalidated

## Settings allowlist

See `PUBLIC_SETTING_KEYS` in `src/lib/validation/content.ts`. Secrets never editable.
