# Phase 5 — Impact Report

**Date:** 2026-09-16  
**Database:** `anokhagift_db`  
**Tables before Phase 5:** 46  
**Migrations applied:** phase2, phase3, phase4  
**Status:** Pre-implementation audit complete — proceed with additive migration and implementation.

---

## 1. Existing models being reused

| Model | Phase 5 use |
| --- | --- |
| `Cart` / `CartItem` | Guest + customer carts; fingerprints; gift wrap/message; price snapshots |
| `Wishlist` / `WishlistItem` | Authenticated wishlist |
| `PersonalizationTemplate` / `PersonalizationField` | Template + fields (extended for versioning/status) |
| `ProductPersonalizationTemplate` | Product/variant → template binding |
| `Product` / `ProductVariant` / `ProductMedia` | Variant selection, pricing, availability |
| `User` / sessions (Phase 4) | Authenticated cart/wishlist ownership |
| `SiteSetting` | Gift-wrap charge + cart lifecycle config |
| `AuditLog` | Template publish/retire; safe cart-merge events |
| `MediaStorage` (Phase 4) | Extended for private personalization uploads |

**Not inventing:** Order, Payment, Shipment, Coupon redemption.

---

## 2. Schema gaps → additive changes

### Cart
- Treat `sessionToken` column as **guest token hash** (never store raw token). Document rename-in-place semantics; no drop.
- Add `lastActivityAt`, `mergedIntoCartId` (nullable self-ref)
- Application-enforced one ACTIVE cart per `(userId, currency)` / `(guestTokenHash, currency)` (MariaDB lacks partial unique indexes)

### CartItem
- Add `templateId` (nullable FK), `personalizationChargeSnapshot`, `giftWrapChargeSnapshot`, `priceCalculatedAt`
- Add `previewApprovedAt`, `personalizationDataHash`, `lineUnavailable` (bool)
- Existing `customizationFingerprint` + unique `(cartId, variantId, fingerprint)` reused

### PersonalizationTemplate
- Add `status` (`DRAFT` | `PUBLISHED` | `RETIRED`), `publishedAt`, `familyCode`, `personalizationCharge` (Decimal)
- Keep unique `code` (each version = distinct code e.g. `DEV-FRAME-V2`); `familyCode` groups versions
- Published rows treated as immutable in application layer

### New models
- `PersonalizationUpload` — private uploads (owner user/guest hash, storage key, status, mime, dimensions, expiresAt)
- `PersonalizationPreview` — generated preview metadata, source hash, approval fields

### Permissions (seed)
- `personalization.template.view|create|update|publish|retire`, `personalization.preview.view`
- Grant to SUPER_ADMIN + CATALOGUE_MANAGER (not Content Manager by default)

---

## 3. Migration

Named: `phase5_cart_wishlist_personalization`  
Review SQL for no DROP TABLE / destructive alters.

---

## 4. Routes

| Route | Change |
| --- | --- |
| `/cart` | Functional cart UI |
| `/wishlist` | Authenticated wishlist |
| `/products/[slug]` | Variant picker + personalization flow |
| Header | Real cart/wishlist counts |
| `/dashadmin/personalization/templates*` | Template admin CRUD |
| `/api/personalization/uploads/*`, `/api/personalization/previews/*` | Private media |

Login/register: trigger guest-cart merge.

---

## 5. Guest-cart security

- Cookie `ag_guest_cart` (HttpOnly, SameSite=Lax, Secure in prod, ~30d)
- Raw token = cryptographically random; DB stores SHA-256 hash in `Cart.sessionToken`
- Never authorize by cart DB id alone
- Rotate token after merge

---

## 6. Cart-merge strategy

Transactional: resolve guest + customer ACTIVE carts → revalidate lines → fingerprint match → merge qty or keep separate → transfer upload/preview ownership → mark guest CONVERTED → invalidate guest cookie.

---

## 7. Personalization / uploads / preview

- Structured fields only (TEXT, MULTILINE_TEXT, IMAGE, DATE, SELECT, COLOUR, FONT)
- Private storage root `storage/uploads/personalization/`
- Server-side preview via `sharp` (bounded canvas); watermark “Preview”
- Explicit approval checkbox; input changes invalidate approval

---

## 8. Pricing

Server Decimal service: unit + personalization charge + gift-wrap × qty. Snapshots on CartItem. No shipping/tax/coupons. INR only.

---

## 9. Cart expiry

Config via SiteSetting / env defaults: guest 30d, customer 90d, temp uploads shorter. Cleanup CLI with dry-run. No abandoned-cart emails.

---

## 10. Risks & deferred

| Risk | Mitigation |
| --- | --- |
| Partial unique ACTIVE carts | Transactions + careful find-or-create |
| Mutable template rows historically | Immutability rules for PUBLISHED going forward |
| sharp native install | Pin compatible version; document |
| Preview quality | Representative only; not print file |

**Deferred Phase 6:** checkout, orders, Razorpay, COD, Shiprocket, coupons, abandoned emails, free-form canvas, AI tools.

---

*Impact report complete. Implementation may proceed.*
