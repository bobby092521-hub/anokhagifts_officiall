# Phase 5 — Upload Security

## Location

Private root: `storage/uploads/personalization/` (`getPersonalizationStorage()`).

## Validation (application layer)

- Allowed MIME: JPEG, PNG, WebP
- Max size: 5 MB per file
- Keys sanitized against path traversal
- Files written with `wx` flag (no overwrite)

## Ownership

Upload rows store `userId` and/or `guestTokenHash`. Download/generate endpoints must verify `identityOwnsPersonalizationResource()`.

## Expiry

`expiresAt` and lifecycle job mark/delete unreferenced stale uploads. See `PHASE_5_CART_LIFECYCLE.md`.

## Not in scope

Virus scanning, CDN signing, WAF — planned for production hardening.
