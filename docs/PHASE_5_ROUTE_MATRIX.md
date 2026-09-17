# Phase 5 — Route Matrix

## Storefront (existing / Phase 5 capable)

| Route | Auth | Notes |
| --- | --- | --- |
| `/cart` | Guest or customer | Cart UI + mutations |
| `/wishlist` | Customer | Authenticated wishlist |
| `/products/[slug]` | Public | Variant + personalization flow |

## Admin — personalization templates

| Route | Permission | Purpose |
| --- | --- | --- |
| `/dashadmin/personalization/templates` | `personalization.template.view` | List, search, filter, paginate |
| `/dashadmin/personalization/templates/new` | `personalization.template.create` | New family draft |
| `/dashadmin/personalization/templates/[id]/edit` | `personalization.template.view` | Edit draft / publish / retire / clone |
| `/dashadmin/personalization/templates/families/[familyCode]` | `personalization.template.view` | Version history |

## RBAC grants

| Role | Template permissions |
| --- | --- |
| `SUPER_ADMIN` | All (via seed) |
| `CATALOGUE_MANAGER` | All six template + preview.view |
| `CONTENT_MANAGER` | **None** |

## API (personalization media)

Private upload/preview routes under `/api/personalization/*` (see upload security doc).

## Deferred

Checkout, payment webhooks, order admin.
