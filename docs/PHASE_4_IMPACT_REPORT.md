# Phase 4 — Impact Report

**Date:** 2026-09-16  
**Database:** `anokhagift_db`  
**Tables before Phase 4:** 43  
**Migrations applied:** `phase2_initial_data_foundation`, `phase3_storefront_content_foundation`  
**Status:** Pre-implementation audit complete — proceed with additive migration and implementation.

---

## 1. Existing authentication-related models

| Model | Table | Phase 4 use |
| --- | --- | --- |
| `User` | `ag_users` | Shared identity (email/mobile, password hash, status, verification timestamps) |
| `Address` | `ag_addresses` | Customer address CRUD with ownership via `userId` |
| `Role` / `Permission` / `UserRole` / `RolePermission` | `ag_*` | RBAC |
| `AuditLog` | `ag_audit_logs` | Administrative audit trail |
| `SiteSetting` | `ag_site_settings` | Public settings allowlist management |

**Missing (to add additively):**

- `AuthToken` — email verification + password-reset tokens (hashed, single-use, expiring)
- `AuthSession` — database-backed session records for revocation (JWT `jti` linked)
- `InventoryAdjustment` — stock change history (variants currently store `inventoryQuantity` only)

**Not present / not inventing:** separate AdminUser, duplicate Session from a second auth library.

---

## 2. Existing roles and permissions

**Roles seeded:** `SUPER_ADMIN`, `CATALOGUE_MANAGER`, `ORDER_MANAGER`, `DESIGNER`, `PRODUCTION`, `ACCOUNTS`, `DISPATCH`, `CUSTOMER_SUPPORT`, `CUSTOMER`.

**Permissions seeded (coarse):**  
`catalogue.read/write`, `orders.read/write`, `payments.read/refund`, `shipments.read/write`, `content.read/write`, `users.read/write`, `settings.read/write`.

**Gaps vs Phase 4:**

- No `CONTENT_MANAGER` role (will add via seed)
- Coarse permissions only — will add fine-grained keys additively and map legacy keys in the authorization helper
- Only `SUPER_ADMIN` currently receives all permissions in seed; catalogue/content managers need scoped grants

**Current auth code (reuse, do not replace):**

- `bcryptjs` password hashing (cost 12)
- `jose` HS256 signed HTTP-only cookie `ag_session`
- Middleware gate for `/dashadmin/*` and `/account/*`
- Server actions: admin email login, customer mobile login, logout
- Staff role check via `STAFF_ROLE_CODES`

---

## 3. Routes that will become protected

| Route group | Protection |
| --- | --- |
| `/dashadmin` (except `/dashadmin/login`) | Staff session + permission checks |
| `/account`, `/account/*` (except login/register aliases) | Customer session |
| `/track-order` | Customer session (existing) |
| Admin Server Actions / mutations | Per-permission `requirePermission` |
| Customer address/profile mutations | Ownership-scoped |

---

## 4. New public authentication routes

| Route | Purpose |
| --- | --- |
| `/login` | Customer email/mobile login (canonical; `/account/login` redirects or shares UI) |
| `/register` | Customer registration only |
| `/forgot-password` | Generic forgot-password request |
| `/reset-password` | Token-based password reset |
| `/verify-email` | Email verification foundation |
| `/dashadmin/login` | Existing admin login (keep) |

---

## 5. New customer account routes

| Route | Purpose |
| --- | --- |
| `/account` | Dashboard (profile summary, verification, address count; orders/wishlist placeholders) |
| `/account/profile` | Name / mobile updates (allowlisted) |
| `/account/addresses` | Address CRUD |
| `/account/security` | Password change, session logout |
| `/account/orders` | Keep Phase 3 placeholder (no order data fabrication) |

---

## 6. Admin routes being upgraded

| From (Phase 3 read-only) | To |
| --- | --- |
| `/dashadmin` | Real catalogue/content statistics |
| `/dashadmin/catalogue/products` | Paginated CRUD + new/edit |
| `/dashadmin/catalogue/categories` | CRUD |
| — | `/dashadmin/catalogue/collections` |
| — | `/dashadmin/catalogue/occasions` |
| — | `/dashadmin/catalogue/recipients` |
| `/dashadmin/content/pages` | CRUD |
| `/dashadmin/content/blog` | CRUD |
| — | `/dashadmin/content/banners` |
| — | `/dashadmin/settings` (public allowlist only) |
| — | `/dashadmin/audit` (view-only, `audit.view`) |

Remove read-only preview wording after authz verification.

---

## 7. Catalogue/content entities receiving CRUD

Products (+ variants, media refs, category/collection/occasion/recipient links, specs, SEO), Categories, Collections, Occasions, Recipients, Inventory adjustments, Banners, Pages, Blog posts, Public site settings, Product media records.

**Out of scope:** orders, payments, shipments, cart/wishlist mutations, personalization studio, coupons, reviews.

---

## 8. Required additive schema changes

1. **User:** `termsAcceptedAt`, `privacyAcceptedAt` (nullable DateTime)
2. **Enum `AuthTokenPurpose`:** `EMAIL_VERIFICATION`, `PASSWORD_RESET`
3. **Model `AuthToken`:** hashed token, purpose, expiry, usedAt, userId
4. **Model `AuthSession`:** session id (`jti`), userId, expiresAt, revokedAt, metadata
5. **Model `InventoryAdjustment`:** variantId, previous/adjustment/new qty, reason, actorId, note
6. Relations on `User` / `ProductVariant` as needed

No drops, no Decimal changes, no weakening of unique constraints.

---

## 9. Required migration

Named migration: `phase4_auth_rbac_admin_management`  
Apply only after SQL review (no unexpected DROP/destructive ALTER).

---

## 10. Seed changes

- Upsert fine-grained permissions + `CONTENT_MANAGER` role
- Grant scoped permissions to `CATALOGUE_MANAGER` and `CONTENT_MANAGER`
- Keep `SUPER_ADMIN` = all permissions
- **Fix:** optional admin seed must **not** overwrite existing admin password on re-seed
- Optional catalogue/content manager demo users only if explicit env vars present
- Never seed production default passwords
- Keep catalogue/content seed idempotent

---

## 11. Media-storage strategy

- Adapter interface (`MediaStorage`) with local development implementation
- Files under `storage/uploads/` (gitignored), served via authenticated/public media route with generated keys
- MIME + size + extension allowlist; reject SVG/executables; no client paths
- Production: document S3/R2 requirements; local adapter is **not** production-ready
- Fallback: media-record CRUD with placeholder URLs if upload blocked

---

## 12. Security risks (pre-mitigation)

| Risk | Mitigation plan |
| --- | --- |
| JWT-only sessions cannot revoke | Add `AuthSession` + validate on read |
| Middleware-only admin gate | Re-check permissions in every Server Action/query |
| Password overwrite on seed | Update-only non-secret fields when user exists |
| Email enumeration | Generic forgot-password / verify responses |
| Open redirects | Allowlist internal paths only |
| Mass assignment | Explicit Zod field maps |
| Coarse RBAC insufficient | Fine-grained permissions + server checks |
| Local uploads | Path traversal guards, generated keys, limits |
| Rate limiting without Redis | In-memory / DB foundation; document production limits |
| CSP breakage | Add safe headers incrementally; test build |

---

## 13. Backward-compatibility

- Existing Phase 3 storefront queries unchanged in contract
- Existing `/account/login` and `/dashadmin/login` remain valid
- Coarse permission keys retained alongside fine-grained keys
- Seeded catalogue/CMS content preserved
- Decimal money fields untouched
- No cart/checkout behaviour introduced

---

## 14. Deferred functionality (Phase 5+)

Cart mutations, wishlist mutations, checkout, Razorpay, COD, Shiprocket, shipping rates, coupons, reviews, personalization studio, customer uploads, production jobs, order/payment/shipment management, marketing/transactional email provider, social/OTP/2FA login, bulk import, distributed Redis rate limiting.

---

## 15. Chosen authentication architecture

**Continue:** Prisma `User` + `bcryptjs` + `jose` signed HTTP-only cookie sessions, extended with `AuthSession` revocation and `AuthToken` flows.  
**Do not introduce:** Auth.js / NextAuth / Passport as a second competing system.

---

*Impact report complete. Implementation may proceed.*
