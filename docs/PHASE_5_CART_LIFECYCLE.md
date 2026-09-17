# Phase 5 — Cart Lifecycle

## Configuration

| Setting | Default | Env override |
| --- | --- | --- |
| Guest cart TTL | 30 days | `GUEST_CART_MAX_AGE_DAYS` in code |
| Customer cart TTL | 90 days | `CUSTOMER_CART_MAX_AGE_DAYS` |
| Abandon after inactivity | 14 days | `CART_ABANDON_AFTER_DAYS` |
| Temp upload max age | 48 hours | `TEMP_UPLOAD_MAX_AGE_HOURS` |
| Batch size | 100 | `CART_LIFECYCLE_BATCH_SIZE` |

## Job

`src/lib/cart/lifecycle.ts` — `runCartLifecycle({ dryRun })`

1. **Expire:** `ACTIVE` carts with `expiresAt <= now` → `EXPIRED`
2. **Abandon:** `ACTIVE` carts with `lastActivityAt` older than threshold (still before expiry)
3. **Uploads:** mark/delete unreferenced uploads past expiry/age
4. **Previews:** delete unreferenced expired preview files + rows

Referenced IDs are collected from ACTIVE/ABANDONED cart line JSON and preview refs.

## CLI

```bash
npm run cart:cleanup:dry-run
npm run cart:cleanup
```

Requires `DATABASE_URL` (loads via `dotenv` in script).

## Safety

Dry-run reports counts only — no DB or filesystem mutations.
