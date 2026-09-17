# Phase 6 — Idempotency

## CheckoutAttempt

- Opaque `publicId` + scoped `idempotencyKey`  
- Unique: `(userId, idempotencyKey)` or `(guestTokenHash, idempotencyKey)`  
- Stores `pricingHash`, `cartSnapshotHash`, amount, method, expiry  
- Same key + same payload → same attempt/result  
- Same key + different cart/amount → rejected  

## Orders / payments

- Unique public `orderNumber` (non-sequential DB id)  
- Unique `Payment.publicId`, `providerOrderId`, `providerPaymentId`  
- `Order.checkoutAttemptId` unique → one order per attempt  
- Double-click / refresh / network retry safe via transactions + unique constraints  

## Finalization

Payment capture, inventory finalize, coupon finalize, cart convert each guarded to run once.
