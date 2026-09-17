# Phase 5 — Pricing Rules

## Line formula

Per unit:

```
unitPrice + personalizationCharge + (giftWrapping ? giftWrapCharge : 0)
```

Line subtotal = per unit × quantity.

Implementation: `calculateLinePrice()` in `src/lib/cart/pricing.ts`.

## Sources

| Component | Source |
| --- | --- |
| Unit price | Active variant price at add/update time |
| Personalization charge | Published template `personalizationCharge` |
| Gift wrap | Site setting `gift_wrap_charge_inr` (seed default `49.00`) |

## Snapshots

Stored on `CartItem` so later template/setting changes do not rewrite historical lines.

## Excluded (Phase 6)

Shipping, tax, coupons, currency conversion.

## Freshness

`PRICE_FRESHNESS_MS` (15 minutes) guides optional recalculation on cart read (service layer).
