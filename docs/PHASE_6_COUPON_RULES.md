# Phase 6 — Coupon Rules

## Models

- `Coupon` / `CouponUsage` (finalized, requires `orderId`)  
- `CouponReservation` (pending hold during online payment)

## Validation

- Normalize code: trim + uppercase for matching; store snapshot as entered-normalized  
- Status `ACTIVE`  
- `startsAt` / `endsAt` window  
- `minimumOrderAmount` against eligible subtotal  
- Cap by `maximumDiscountAmount`  
- Overall `usageLimit` counts `CouponUsage` + active `RESERVED` reservations  
- `perUserUsageLimit` for authenticated users; guests keyed by fingerprint where configured  
- `applicableRules` JSON for product/category filters when present  
- Currency INR only in Phase 6

## Types

| `DiscountType` | Behaviour |
| --- | --- |
| `FIXED_AMOUNT` | Subtract fixed amount (≤ eligible subtotal) |
| `PERCENTAGE` | Percent of eligible subtotal, capped |
| `FREE_SHIPPING` | Zero shipping (if coupon type used) |

Discount does **not** apply to tax. Shipping is discountable only for `FREE_SHIPPING`.

## Lifecycle

1. Preview validation at review (no reservation)  
2. On Razorpay attempt: `CouponReservation` RESERVED  
3. On COD place / payment CAPTURED: finalize → `CouponUsage` + reservation FINALIZED  
4. On fail/expiry: reservation RELEASED/EXPIRED  
5. Failed payment does not permanently consume usage  
6. One order cannot consume the same coupon twice (`@@unique([couponId, orderId])`)
