# Phase 6 — Test Report

## Automated (this machine)

| Suite | Result |
| --- | --- |
| TypeScript (`tsc --noEmit`) | PASS |
| ESLint | PASS |
| Production build (`next build`) | PASS — checkout, order-confirmation, dashadmin orders/payments routes present |
| Unit tests (`tests/unit`, 49) | PASS (Phase 2–6 unit coverage including Phase 6 money/GST/coupons/signatures) |
| Integration / migrate status / seed | **BLOCKED** — MariaDB at `127.0.0.1:3306` unreachable (XAMPP MySQL not running) |
| HTTP smoke / browser a11y | Not re-run while DB down |

## Manual / provider

Razorpay Test Mode credentials are not configured in `.env`.

```text
PASS WITH WARNINGS — RAZORPAY USER ACTION REQUIRED
```

Set `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `RAZORPAY_MODE=test`, start MariaDB, re-seed, then verify success/failure/dismiss/duplicate webhook/COD.

## Accessibility

Checkout forms use labels, alerts, progress nav, and disabled submit. Full a11y PASS not claimed without browser verification.
