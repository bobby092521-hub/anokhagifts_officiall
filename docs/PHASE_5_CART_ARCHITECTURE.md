# Phase 5 — Cart Architecture

## Overview

Guest and authenticated customers share one cart service (`src/lib/cart/service.ts`) backed by `Cart` / `CartItem` models. Currency is fixed to INR (`CART_CURRENCY`).

## Identity

- **Customer:** ACTIVE cart keyed by `userId` + `currency`.
- **Guest:** ACTIVE cart keyed by SHA-256 hash of the `ag_guest_cart` cookie token (`Cart.sessionToken`). Raw tokens never persist in the database.

## Line identity

Each line is unique per `(cartId, variantId, customizationFingerprint)`. Fingerprints are computed server-side from product, variant, template, personalization JSON, gift wrap, and gift message.

## Pricing snapshots

`CartItem` stores `unitPriceSnapshot`, `personalizationChargeSnapshot`, `giftWrapChargeSnapshot`, and `priceCalculatedAt`. Totals use `Decimal.js` via `src/lib/cart/pricing.ts`.

## Personalization binding

Optional `templateId` references a **published** `PersonalizationTemplate`. Preview approval is required before add-to-cart when personalization is present.

## Statuses

| Status | Meaning |
| --- | --- |
| `ACTIVE` | Mutable cart |
| `CONVERTED` | Guest cart merged into customer cart |
| `ABANDONED` | Inactive but not yet expired (lifecycle job) |
| `EXPIRED` | Past `expiresAt` |

## Deferred (Phase 6)

Checkout, orders, coupons, tax, shipping quotes.
