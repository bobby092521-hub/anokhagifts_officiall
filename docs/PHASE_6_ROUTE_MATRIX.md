# Phase 6 — Route Matrix

| Route | Anon | Guest cart | Customer | Other customer | Content Mgr | Catalogue Mgr | Order/Payment admin | Super Admin |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `/checkout*` | redirect/block empty | yes | yes | n/a | n/a storefront | n/a | n/a | n/a |
| `/order-confirmation/[ref]` | guest token only | token | owner | deny | deny | deny | deny | deny* |
| `/account/orders*` | login | login | own orders | deny | deny | deny | deny | deny* |
| `/dashadmin/orders*` | deny | deny | deny | deny | deny | deny | view | view |
| `/dashadmin/payments*` | deny | deny | deny | deny | deny | deny | view | view |
| `/dashadmin/payments/reconciliation` | deny | deny | deny | deny | deny | deny | reconcile | yes |
| `POST /api/webhooks/razorpay` | signature only | — | — | — | — | — | — | — |

\* Super Admin accessing storefront customer routes still needs customer session; admin uses dashadmin.

Private routes: `force-dynamic`, `noIndex`, not in public sitemap.
