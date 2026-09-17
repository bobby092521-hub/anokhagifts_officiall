# Phase 4 — Authentication Architecture

## Choice

Continue the existing **Prisma User + bcryptjs + jose JWT cookie** stack. Do **not** introduce Auth.js/NextAuth as a second system.

## Identity

- Single `User` model for customers and staff
- Roles via `UserRole` / `Role` / `Permission` / `RolePermission`
- Public registration always assigns `CUSTOMER` only (server-side)
- Staff access requires a staff role **and** `kind: "admin"` session

## Passwords

- bcrypt cost factor **12** (`src/lib/auth/password.ts`)
- Policy: 8–128 characters; no silent truncation
- Hashes never returned in APIs or session payloads

## Sessions

- HTTP-only cookie `ag_session` (SameSite=Lax; Secure in production)
- JWT (HS256) signed with `AUTH_SECRET` (≥16 chars required)
- JWT `jti` stored in `AuthSession` for revocation
- `getSession()` validates DB row: not revoked, not expired, user ACTIVE
- Logout / password reset / change password revoke sessions
- Max age: 7 days

## Tokens

- `AuthToken` stores **SHA-256 hash** only
- Purposes: `EMAIL_VERIFICATION`, `PASSWORD_RESET`
- Single-use + TTL (verify 24h, reset 1h)
- Production never returns raw tokens in responses
- Development may surface `devLink` when `NODE_ENV !== "production"`

## Rate limiting

- In-memory foundation (`src/lib/auth/rate-limit.ts`)
- **Not** production-distributed (no Redis in Phase 4)

## Email

- No transactional provider in Phase 4
- Verification/reset foundation ready; do not claim email was sent

## Cookie behaviour

| Env | Secure | SameSite | HttpOnly |
| --- | --- | --- | --- |
| development | false | Lax | true |
| production | true | Lax | true |
