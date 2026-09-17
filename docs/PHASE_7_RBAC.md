# Phase 7 — RBAC

| Role | Phase 7 permissions |
| --- | --- |
| PRODUCTION | `production.*`, `admin.dashboard.view`, `order.view` |
| DISPATCH | `fulfilment.*`, `shipment.*`, `order.view`, `admin.dashboard.view`, `invoice.view` |
| ACCOUNTS | `refund.*`, `invoice.*`, existing `payment.*` |
| ORDER_MANAGER | + `fulfilment.view`, `order.cancel`, `production.view`, `notification.view` |
| CUSTOMER_SUPPORT | `order.view`, `notification.view` (no `refund.manage`) |
| CATALOGUE / CONTENT | unchanged (no fulfilment/refund) |

Fine-grained keys defined in `src/lib/auth/types.ts` and seeded in `prisma/seed.ts`.
