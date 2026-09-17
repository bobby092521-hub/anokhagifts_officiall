# Sitemap — Anokha Gift

## Public storefront

| Route | Status |
| --- | --- |
| `/` | DB-backed homepage |
| `/shop`, `/products/[slug]`, `/category/[slug]`, `/collections/[slug]` | Catalogue |
| `/occasions`, `/recipients`, search, bestsellers, new arrivals | Catalogue |
| `/blog`, CMS/policy pages | Content |
| `/login`, `/register`, `/forgot-password`, `/reset-password`, `/verify-email` | Auth (Phase 4) |
| `/style-guide` | Dev only (noindex) |

## Customer account (authenticated)

| Route | Status |
| --- | --- |
| `/account` | Dashboard |
| `/account/profile` | Profile |
| `/account/addresses` | Addresses |
| `/account/security` | Password + sessions |
| `/account/orders`, `/account/orders/[publicOrderNumber]` | Authenticated order history (ownership enforced) |
| `/wishlist`, `/cart` | Phase 5 cart/wishlist (customer wishlist requires login) |
| `/checkout`, `/checkout/address`, `/checkout/review`, `/checkout/payment`, `/checkout/result` | Phase 6 checkout (noindex, dynamic) |
| `/order-confirmation/[publicReference]` | Confirmation (auth ownership or guest token) |
| `POST /api/webhooks/razorpay` | Razorpay webhooks (signature required) |

## Admin (`/dashadmin`, noindex)

Requires staff session + permissions. Login: `/dashadmin/login`.

| Area | Routes |
| --- | --- |
| Overview / audit / settings | `/dashadmin`, `/dashadmin/audit`, `/dashadmin/settings` |
| Catalogue | products, categories, collections, occasions, recipients (+ new/edit) |
| Personalization | `/dashadmin/personalization/templates` (+ new/edit, family versions) |
| Content | banners, pages, blog (+ new/edit) |
| Orders / payments | `/dashadmin/orders`, `/dashadmin/payments`, `/dashadmin/payments/reconciliation` (`order.view` / `payment.view` / `payment.reconcile`) |
| Production / fulfilment / refunds / notifications | `/dashadmin/production/*`, `/dashadmin/fulfilment/*`, `/dashadmin/refunds`, `/dashadmin/notifications/*` (Phase 7 RBAC) |
| Document downloads | `GET /api/documents/invoice/[id]`, `GET /api/documents/shipment/[id]/label` |

Admin routes are excluded from the public sitemap.

## Phase 7 storefront

| Route | Status |
| --- | --- |
| `/track-order` | Production + shipment timeline, masked AWB |
| `/account/orders/[publicOrderNumber]` | Extended tracking + invoice download |

## Deferred (Phase 8+)

Returns/exchange, store credit, multi-warehouse, multi-aggregator.
