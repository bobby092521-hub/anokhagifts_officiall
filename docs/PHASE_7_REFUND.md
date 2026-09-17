# Phase 7 — Refunds

- `computeRefundableBalance` — excludes COD online refunds; sums active refund rows.
- `initiateFullRefund` — idempotent key, Razorpay API, never sets `PROCESSED` locally without webhook/reconcile.
- Admin UI: `/dashadmin/refunds` (`refund.view`, `refund.manage`, `refund.reconcile`).
- COD: offline guidance (`COD_OFFLINE`).
