# Phase 4 — Media Security

## Adapter

`MediaStorage` + `LocalDiskStorage` (`src/lib/media/storage.ts`)

- Root: `storage/uploads/` (gitignored)
- Generated keys only; path traversal rejected
- MIME allowlist: JPEG, PNG, WebP
- Max size 5MB
- Served via `/api/media/[...key]`

## Production requirements

Local disk is **not** production-ready. Plan S3 / Cloudflare R2 (or similar) behind the same interface: private bucket, signed URLs or CDN, virus scanning optional, no executable MIME, separate public CDN domain.

## Blockers

None for foundation; SVG rejected; no client-provided paths.
