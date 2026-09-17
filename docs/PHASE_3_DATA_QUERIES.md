# Phase 3 Data Queries

## Public product filter (all listings)

- `status = ACTIVE`
- `deletedAt = null`
- `publishedAt <= now`

## Key functions

| Function | Purpose |
| --- | --- |
| `getHomepageCatalogue` | Parallel categories/occasions/recipients/bestsellers/new arrivals |
| `getShopProducts` | Paginated shop |
| `getCategoryProducts` / `getCollectionProducts` / `getOccasionProducts` / `getRecipientProducts` | Taxonomy listings |
| `getProductBySlug` | PDP + related |
| `searchProducts` | Bounded `contains` search (no raw SQL concat) |
| `getPublishedPageBySlug` / `getBlogPostBySlug` | CMS |
| `getActiveBanners` / `getPublicSiteSettings` | Homepage chrome |
| `adminList*` | Read-only dashadmin (no customers/orders/payments) |

## N+1 prevention

Product cards load media, primary category, collection badges and variant counts via a shared `include` in one query per page.
