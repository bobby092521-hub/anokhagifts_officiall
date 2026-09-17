# Phase 6 — Payment State Machine

Uses `PaymentStatus` including additive `EXPIRED`.

## States

| State | Use |
| --- | --- |
| `CREATED` | Local payment row before provider acceptance |
| `PENDING` | Awaiting customer / COD collection |
| `AUTHORIZED` | Reserved for future auth-capture (unused in Phase 6 default) |
| `CAPTURED` | Razorpay success verified |
| `FAILED` | Provider/customer failure |
| `CANCELLED` | Explicit cancel |
| `EXPIRED` | Provider order / attempt expired |
| `REFUNDED` / `PARTIALLY_REFUNDED` | Schema only — **no refund processing** |

## Allowed transitions (Phase 6)

```
CREATED → PENDING
CREATED → FAILED
CREATED → CANCELLED
CREATED → EXPIRED
PENDING → CAPTURED
PENDING → FAILED
PENDING → CANCELLED
PENDING → EXPIRED
AUTHORIZED → CAPTURED | FAILED | CANCELLED
```

Refund transitions are documented but not implemented.

## COD

- Method `COD`, status remains `PENDING` (unpaid)  
- Never create a fake `CAPTURED` payment  

## Reconciliation

`reconciliationStatus`: `NONE | PENDING | MATCHED | MISMATCH | NEEDS_REVIEW`  
`needsReview` flag for unresolved provider/local mismatch.
