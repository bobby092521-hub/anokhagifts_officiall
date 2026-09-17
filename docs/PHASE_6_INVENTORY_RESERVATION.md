# Phase 6 — Inventory Reservation

## Model

`InventoryReservation` linked to `CheckoutAttempt` + `ProductVariant`.

## Policy

| Product | Online payment | COD |
| --- | --- | --- |
| Stock-tracked (`inventoryPolicy` DENY, not made-to-order) | Reserve on provider-order create; finalize on capture; release on fail/expiry | Deduct/reserve at placement |
| Made-to-order | Skip stock reservation | Skip |

## Concurrency

- Conditional updates: `UPDATE ... WHERE inventory_quantity >= ?`  
- Never allow negative quantity  
- Reservation/finalize/release are idempotent by status checks  
- Duplicate webhook cannot deduct twice  
- Movements recorded via `InventoryAdjustment`

## TTL

Default reservation TTL: **20 minutes** (config). Cleanup expires `RESERVED` past `expiresAt` and restores quantity once.

## Recovery

If payment status is uncertain, do **not** release inventory; mark payment for reconciliation.
