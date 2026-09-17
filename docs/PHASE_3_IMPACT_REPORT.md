# Phase 3 Impact Report — Anokha Gift

## Audit date

2026-09-16

## Current foundation verified

| Item | Status |
| --- | --- |
| Database | `anokhagift_db` reachable |
| Tables | 43 (42 `ag_*` + `_prisma_migrations`) |
| Applied migration | `20260916062633_phase2_initial_data_foundation` |
| Prisma | 6.19.0 — migrate status clean |
| Seeded products | 3 development products |
| Seeded categories | 3 (need 6) |
| Pages / banners / blog | 0 (need seed) |
| Homepage | Still uses `src/lib/mock-data.ts` |
| Public catalogue routes | `ComingSoon` placeholders |
| `/dashadmin` | Visual ComingSoon inside storefront `SiteShell` |

## Existing models reused (no duplicates)

`Category`, `Collection`, `Occasion`, `Recipient`, `Product`, `ProductVariant`, `ProductMedia`, junction tables, `Banner`, `Page`, `BlogPost`, `SiteSetting`.

## Schema gaps (additive only)

| Gap | Decision |
| --- | --- |
| `Occasion.description` missing | Add optional `Text` column |
| `Recipient.description` missing | Add optional `Text` column |
| Category slug for “Personalized Photo Frames” | Seed as `personalized-photo-frames` (stable); keep `photo-frames` redirect to category/listing |
| Admin separate layout | Root layout currently wraps all pages in `SiteShell` — move storefront chrome into `(storefront)` group; add `dashadmin` admin shell |

No destructive changes. Migration name if applied: `phase3_storefront_content_foundation`.

## Routes being upgraded

`/`, `/shop`, `/occasions`, `/recipients`, `/new-arrivals`, `/best-sellers`, `/personalized-gifts`, `/photo-frames`, `/corporate-gifts`, `/search`, `/about`, `/contact`, `/faq`, `/shipping-policy`, `/replacement-policy`, `/privacy-policy`, `/terms`, `/dashadmin`

## New routes

| Route | Purpose |
| --- | --- |
| `/category/[slug]` | Canonical category listing |
| `/collections/[slug]` | Collection listing |
| `/occasions/[slug]` | Occasion listing |
| `/recipients/[slug]` | Recipient listing |
| `/products/[slug]` | Product detail foundation |
| `/blog`, `/blog/[slug]` | Blog foundation |
| `/dashadmin/catalogue` (+ products, categories) | Read-only preview |
| `/dashadmin/content` (+ pages, blog) | Read-only preview |

## Reusable components

`ProductCard`, `CategoryCard`, `OccasionCard`, `RecipientCard`, `SectionHeading`, `Breadcrumbs`, `Button`, `EmptyState`/`LoadingState`/`ErrorState`, `SiteShell`, branding tokens.

## Seed-data changes

Expand categories (6), collections (5), products (≥12), banners (3), CMS pages (7), blog posts (≥3). Keep idempotent upserts with stable slugs; mark `[DEV]` products.

## Risks and compatibility

1. Restructuring layouts to separate admin from storefront may briefly affect import paths — verify build.
2. Style-guide still uses mock data for demos (acceptable).
3. Testimonials remain mock (explicit Phase 3 rule).
4. Wishlist/quick-view remain non-functional with deferred labelling.
5. Product structured data must not claim reviews/availability/purchasability.

## Migration required?

**Yes — small additive only** for `Occasion.description` and `Recipient.description`.
