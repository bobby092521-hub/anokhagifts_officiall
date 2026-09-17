# Phase 6 — Order State Machine

Uses existing `OrderStatus` enum (no invented values).

## Phase 6 active states

| State | Meaning |
| --- | --- |
| `DRAFT` | Checkout attempt created; not customer-visible as placed |
| `PENDING_PAYMENT` | Online payment in progress |
| `PAYMENT_FAILED` | Verified failure / abandoned after expiry |
| `PAID` | Online payment captured (pre-confirm hop) |
| `CONFIRMED` | Placed (COD unpaid or online after capture) |
| `CANCELLED` | Cancelled before fulfilment |
| `EXPIRED` | Not in OrderStatus — use `PAYMENT_FAILED` / attempt `EXPIRED` |

Fulfilment states (`IN_PRODUCTION` … `DELIVERED`, returns) exist in schema but are **not transitioned in Phase 6**.

## Allowed transitions (Phase 6)

```
DRAFT → PENDING_PAYMENT
DRAFT → CONFIRMED          (COD placement)
PENDING_PAYMENT → PAID
PENDING_PAYMENT → PAYMENT_FAILED
PENDING_PAYMENT → CANCELLED
PAID → CONFIRMED
PAYMENT_FAILED → PENDING_PAYMENT   (safe retry)
CONFIRMED → CANCELLED              (admin future; not customer UI in Phase 6)
```

All other transitions are rejected by `assertOrderTransition`.

## Rules

- Browser cannot choose status  
- Every transition writes `OrderStatusHistory` with actor/source  
- Payment success ≠ shipped  
- COD is `CONFIRMED` with payment still `PENDING`  
- Failed online payments never become `CONFIRMED`  
- Duplicate callbacks do not re-apply the same transition  
