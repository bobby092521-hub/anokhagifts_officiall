# Phase 7 — Impact Report

**Date:** 2026-09-17  
**Database:** `anokhagift_db` (51 tables, 5 migrations clean)  
**Seed:** Phase 6 seed idempotent (×2 PASS)  
**Unit tests:** 49 PASS  
**Integration:** test DB was behind Phase 6 schema; migrate deploy required before Phase 7 proceeds  
**Razorpay Test Mode:** **USER ACTION REQUIRED** — no keys verified in this environment; payments not production-ready  

---

## 1. Existing models reused

| Model | Phase 7 use |
| --- | --- |
| `Order` / `OrderItem` / `OrderStatusHistory` | Fulfilment gates, cancellation, customer timeline |
| `ProductionJob` + `ProductionStatus` | Personalized production queue (extend fields) |
| `Shipment` / `ShipmentTrackingEvent` | Shiprocket linkage + tracking |
| `Payment` / `Refund` / `PaymentWebhookEvent` | Razorpay refunds + webhook idempotency |
| `InventoryAdjustment` / `InventoryReservation` | Restoration on cancel |
| Personalization preview/upload snapshots on OrderItem | Production asset access |
| `AuditLog` / `SiteSetting` / RBAC | Ops audit + config |
| Phase 6 checkout attempt / coupon usage | Cancellation coupon policy |

---

## 2. Required additive schema changes

1. **Enums (additive values / new enums):** expand `ShipmentStatus`, `RefundStatus`, `ProductionStatus` where needed; add `NotificationStatus`, `OutboxStatus`, `CancellationStatus`, `InvoiceStatus`, webhook process enums if missing  
2. **`Shipment`:** courier ID, pickup ref, package snapshot JSON, idempotency key, request fingerprint, label/manifest storage keys (not raw provider secrets), pickup scheduled at, provider order ID  
3. **`ShipmentTrackingEvent`:** customer-visible flag, normalized status, payload hash  
4. **`ProductionJob`:** QC result, rework count, public id, unique active job constraint strategy  
5. **`Refund`:** public id, currency, idempotency key, actor, reconciliation fields, provider status snapshot  
6. **New:** `OrderCancellation`, `TaxInvoice`, `NotificationTemplate`, `NotificationOutbox`, `ShippingWebhookEvent`, `BackgroundJobRun` (or equivalent)  
7. **Permissions** for production/fulfilment/shipment/refund/invoice/notification  

No duplicate Shipment/Refund/ProductionJob tables.

---

## 3. Provider boundaries

- **Shiprocket:** adapter under `src/lib/shipping/shiprocket/*`; domain never calls raw HTTP  
- Auth: `POST /v1/external/auth/login` → Bearer JWT (~10d)  
- Webhooks: **`x-api-key` shared secret only** (no HMAC documented) → secret URL/token + API reconcile  
- **Razorpay:** extend Phase 6 client for refunds; reuse raw-body webhook HMAC  
- **Notifications:** provider-neutral outbox; log/preview if no email provider  

---

## 4. Workflows (summary)

**Production:** create jobs for personalized items → assign → QC → ready_to_pack → block ship until complete  

**Fulfilment:** package calc → serviceability → create shipment → AWB → label/manifest → pickup → track  

**Cancellation:** eligibility service → saga (stop jobs / cancel SR / restore inventory / refund)  

**Refunds:** server amount → Razorpay refund → webhook finalize  

**Invoice:** concurrency-safe sequence → immutable PDF snapshot  

**Notifications:** outbox after commit → worker send once  

---

## 5. Security / deferred

| Risk | Mitigation |
| --- | --- |
| Shiprocket live writes | `SHIPROCKET_ENABLED=false` + mock adapter in tests |
| Webhook = shared secret only | Document; reconcile critical events via API |
| Invoice GST legal risk | Document professional review required |
| Missing Phase 6 concurrency DB tests | Add Phase 7 unit/integration with mocks; note entry gap |

**Deferred Phase 8:** returns/exchange, store credit, multi-warehouse, multi-aggregator, AI artwork approval, customer post-production edits.

---

*Impact report complete. Implementation may proceed after test-DB migrate + integration re-run.*
