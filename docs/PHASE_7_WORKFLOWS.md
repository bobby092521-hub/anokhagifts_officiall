# Phase 7 — Workflows

Production → fulfilment → shipment → delivery, with cancellation/refund/invoice/notification side paths.

## Order confirmed

1. Online capture (`finalizeCapturedPayment`) or COD (`placeCodOrder`) sets `CONFIRMED`.
2. `runPostOrderConfirmedHooks`: production jobs + `order_confirmation` + payment/COD notification.

## Production

Jobs for personalizable lines → assign → in production → QC → ready to pack / completed. Shipment blocked until `isProductionCompleteForShipping`.

## Fulfilment

Package calc → create shipment (mock or Shiprocket) → AWB → label/manifest → pickup → tracking webhooks.

## Cancellation

Eligibility service → `OrderCancellation` saga (stop jobs, cancel provider shipment, restore inventory, refund when required).

## Refunds

Server-computed balance → Razorpay refund → webhook/reconcile → `PROCESSED`.

## Invoices

Sequence `AG` → immutable snapshot PDF under `.data/invoices/`.

## Notifications

Outbox enqueue after domain events → `jobs:notifications` worker.
