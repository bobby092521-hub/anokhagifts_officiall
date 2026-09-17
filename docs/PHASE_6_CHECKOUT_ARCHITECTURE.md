# Phase 6 — Checkout Architecture

**Status:** Foundation implemented in Phase 6  
**Database:** `anokhagift_db`  
**Provider:** Razorpay (Test Mode for development)

## Overview

Server-authoritative checkout converts an ACTIVE cart into an Order + Payment via an idempotent `CheckoutAttempt`. Browser totals are never trusted.

## Flow

1. Identify customer session or guest cart token  
2. `validateCheckoutEligibility`  
3. Collect contact + shipping/billing address snapshots  
4. Optional coupon validation (preview only until reservation)  
5. Calculate tax (GST) + shipping server-side  
6. Review + personalization acknowledgement  
7. Select RAZORPAY or COD  
8. Create/reuse `CheckoutAttempt` (idempotency key scoped to identity)  
9. COD: place unpaid order OR Razorpay: create provider order + reserve inventory/coupon  
10. Verify signature and/or webhook → finalize  
11. Order confirmation (auth ownership or guest access token)

## Routes

| Route | Purpose |
| --- | --- |
| `/checkout` | Entry / eligibility gate |
| `/checkout/address` | Contact + addresses |
| `/checkout/review` | Totals + acknowledgement |
| `/checkout/payment` | Method + place |
| `/checkout/result` | Pending/success/failure from server |
| `/order-confirmation/[publicReference]` | Confirmation |
| `/account/orders` | Customer history |
| `/api/webhooks/razorpay` | Provider webhooks |

## Domain modules

- `src/lib/checkout/*` — eligibility, tax, shipping, coupons, COD, attempts, orders, inventory  
- `src/lib/payments/*` — Razorpay client, verify, webhook, reconcile  
- `src/app/actions/checkout.ts` — mutations  

## Security

- Secrets never sent to browser (only Key ID)  
- Guest orders require opaque token (hashed at rest)  
- Webhook raw-body HMAC  
- Private routes forced dynamic / noindex  

## Deferred

Shiprocket, fulfilment, refunds, tax invoice PDF, emails — Phase 7+.
