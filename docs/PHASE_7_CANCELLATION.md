# Phase 7 — Cancellation

- `evaluateCancellationEligibility` — order status, shipment rank, production, payment method.
- Customer vs admin actor kinds; personalized in-production may require manual review.
- Saga: cancel production jobs, provider shipment cancel, inventory restore, optional refund.
- Admin: `/dashadmin/fulfilment/orders/[orderNumber]` cancellation form (`order.cancel`).

Policy defaults seeded in `fulfilment.cancellation_policy` SiteSetting JSON.
