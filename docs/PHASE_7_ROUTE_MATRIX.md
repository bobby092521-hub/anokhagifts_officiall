# Phase 7 — Route matrix

## Admin (noindex, force-dynamic)

| Route | Permission |
| --- | --- |
| `/dashadmin/production` | `production.view` |
| `/dashadmin/production/jobs` | `production.view` |
| `/dashadmin/production/jobs/[id]` | `production.view` |
| `/dashadmin/production/quality-check` | `production.quality_check` |
| `/dashadmin/fulfilment` | `fulfilment.view` |
| `/dashadmin/fulfilment/orders` | `fulfilment.view` |
| `/dashadmin/fulfilment/orders/[id]` | `fulfilment.view` |
| `/dashadmin/fulfilment/shipments` | `fulfilment.view` |
| `/dashadmin/fulfilment/shipments/[id]` | `fulfilment.view` |
| `/dashadmin/fulfilment/pickups` | `fulfilment.view` |
| `/dashadmin/fulfilment/exceptions` | `fulfilment.view` |
| `/dashadmin/refunds` | `refund.view` |
| `/dashadmin/notifications` | `notification.view` |
| `/dashadmin/notifications/[id]` | `notification.view` |

## API

| Route | Access |
| --- | --- |
| `GET /api/documents/invoice/[id]` | Order owner, guest token, or `invoice.view` |
| `GET /api/documents/shipment/[id]/label` | `fulfilment.manage` or `shipment.generate_label` |
| `POST /api/webhooks/shiprocket` | `x-api-key` secret |

## Storefront

| Route | Notes |
| --- | --- |
| `/account/orders/[publicOrderNumber]` | Production + shipment timeline, masked AWB, invoice link |
| `/track-order` | Same customer-visible tracking |
