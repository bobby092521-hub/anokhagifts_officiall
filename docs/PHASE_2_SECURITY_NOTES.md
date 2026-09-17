# Phase 2 Security Notes — Anokha Gift

## Credentials

- Database credentials live only in untracked `.env` / `.env.local`
- `.env.example` contains placeholders only
- `.gitignore` excludes `.env` but allows `.env.example`
- Reports and API responses must not expose host/user/password/connection URLs

## Passwords

- User passwords stored as bcrypt hashes (`passwordHash`), never plain text
- No default admin password in source code
- Admin seed requires explicit `SEED_ADMIN_EMAIL` + `SEED_ADMIN_PASSWORD`

## Payment data

Schema stores provider references and amounts only.

**Never store:** card numbers, CVV, UPI PINs, full webhook payloads with secrets.

`PaymentWebhookEvent` stores `payloadHash` for idempotency, not raw sensitive payloads.

## Audit logs

`AuditLog.metadata` must exclude passwords, tokens, and complete payment payloads.

## Site settings

Public settings are flagged with `isPublic`. API secrets must not be stored in `SiteSetting`.

## Database health endpoint

`GET /api/health/database` returns only:

- `status`
- `reachable`
- `timestamp`

Failures log details server-side; client receives generic unhealthy response.

## Server-only modules

Database access is isolated under `src/lib/db/*` with `server-only` import guard.

## Testing safety

Integration tests require `DATABASE_URL_TEST` targeting a dedicated test database (`anokhagift_test_db`). Tests refuse to run destructive checks against `anokhagift_db`.

## TLS / tooling

Local Prisma engine download may require system CA trust (`NODE_OPTIONS=--use-system-ca`) on this workstation. Do not disable TLS verification in committed scripts.
