# Phase 3 Storefront Architecture

## Overview

Phase 3 connects the public storefront and CMS to Prisma/`anokhagift_db` for **browse and content only**. Checkout, auth, cart mutations, payments and shipping remain deferred.

## Layout structure

- `src/app/layout.tsx` — root fonts/metadata only
- `src/app/(storefront)/layout.tsx` — `SiteShell` (announcement, header, footer)
- `src/app/dashadmin/layout.tsx` — separate `AdminShell` (read-only preview)

## Data access

Feature modules (server-only):

- `src/features/catalogue/queries` — products, taxonomies, search
- `src/features/catalogue/mappers` — Decimal → display DTOs
- `src/features/content/queries` — banners, pages, blog, admin read lists

React components never import Prisma Client.

## Caching

Public catalogue/content pages use `export const revalidate = 300` (5 minutes) unless noted.

## Pagination & sort

- Default page size: 12 (max 48)
- Sort allowlist: `featured | newest | price-asc | price-desc | name-asc`
- Query params: `?page=&sort=`

## Media

Local placeholders under `/public/placeholders`. `SafeImage` provides fallbacks. No remote hosts added.
