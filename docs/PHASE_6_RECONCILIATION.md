# Phase 6 — Payment Reconciliation

## Compares

Local Order ↔ Local Payment ↔ Razorpay order ↔ Razorpay payment ↔ callback ↔ webhook events

## Service

`reconcilePayment(paymentPublicId)` / admin batch:

- Pending local with captured provider → finalize (retry-safe)  
- Local CAPTURED without provider confirmation → NEEDS_REVIEW  
- Amount/currency mismatch → MISMATCH + needsReview  
- Do not auto-downgrade CAPTURED from stale events  
- Bound provider API lookups; timeouts; never call on every history page view  

## Admin

`/dashadmin/payments/reconciliation` requires `payment.reconcile` and is audited.  
No refund/capture buttons in Phase 6.
