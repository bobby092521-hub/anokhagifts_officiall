# Phase 7 — Inventory (fulfilment)

- Cancellation restores stock via `inventory-restore` (respects made-to-order / reservation rules).
- Stale checkout reservations: `npm run jobs:inventory-expire` → `expireStaleInventoryReservations`.
- Production does not re-deduct; shipment does not mutate catalogue stock.
