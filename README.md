# Anokha Gift

Personalized gifts and photo frames — Phases 1–7 (UI, Prisma DB, storefront, auth/RBAC/admin CRUD, cart/wishlist/personalization, checkout/payments, production/fulfilment/refunds/notifications).

## Live references

- Customer website (planned production): https://anokhagift.com
- Admin panel (planned): https://anokhagift.com/dashadmin
- Design inspiration only: https://framebazaar.com/ (do not copy assets or code)

## Stack

- Next.js 16 (App Router)
- TypeScript
- Tailwind CSS v4
- MariaDB/MySQL (local XAMPP) — database `anokhagift_db`
- Prisma ORM 6.19
- Auth: bcryptjs + jose HTTP-only sessions (`AUTH_SECRET`)
- Payments: Razorpay (`razorpay@2.9.8`) Test Mode for development
- Shipping: Shiprocket adapter (mock by default; enable with `SHIPROCKET_ENABLED`)
- Notifications: outbox worker (`npm run jobs:notifications`)

## Getting started

```bash
cp .env.example .env
# Edit DATABASE_URL and AUTH_SECRET (never commit .env)
npm install --legacy-peer-deps --cache ./.npm-cache
npm run db:migrate:deploy
npm run db:seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Useful routes:

- `/` — data-backed homepage
- `/shop`, `/products/[slug]` — catalogue with variant selection and personalization
- `/cart` — guest + customer cart (checkout deferred)
- `/wishlist` — authenticated wishlist
- `/login`, `/register`, `/account/*`
- `/dashadmin` — staff admin including `/dashadmin/personalization/templates`
- `/api/health/database` — sanitized DB health check

### Local development logins (after seed)

Set in `.env` (never commit real secrets):

- **Admin:** `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` → `/dashadmin/login` (password not overwritten on re-seed)
- **Customer:** `SEED_CUSTOMER_MOBILE` / `SEED_CUSTOMER_PASSWORD` → `/login`
- **Required:** `AUTH_SECRET` (long random string)

## Phase 4 notes

- Customer registration always creates the `CUSTOMER` role only
- Admin access requires staff roles + permissions (login alone is not enough)
- Catalogue/content CRUD with audit logs and cache revalidation
- Local media uploads under `storage/uploads/` (not production-ready)
- See `docs/PHASE_4_*.md`

## Phase 5 notes

- Guest + customer carts, wishlist, personalization templates (versioned publish/retire)
- Dashadmin: `/dashadmin/personalization/templates`
- Lifecycle CLI: `npm run cart:cleanup` / `cart:cleanup:dry-run`
- See `docs/PHASE_5_*.md`

## Deferred

Checkout, Razorpay, Shiprocket, order management (Phase 6).

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Local development server |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript (`tsc --noEmit`) |
| `npm run test` | Vitest unit + integration tests |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run db:migrate:deploy` | Apply migrations |
| `npm run db:seed` | Idempotent development seed |
| `npm run db:status` | Migration status |
| `npm run cart:cleanup:dry-run` | Report cart/upload lifecycle actions |
| `npm run cart:cleanup` | Run cart/upload lifecycle batch |

## Documentation

- `docs/PHASE_1_*.md` … `docs/PHASE_3_*.md`
- `docs/PHASE_4_IMPACT_REPORT.md`
- `docs/PHASE_4_AUTH_ARCHITECTURE.md`
- `docs/PHASE_4_RBAC_MATRIX.md`
- `docs/PHASE_4_ADMIN_ROUTE_MATRIX.md`
- `docs/PHASE_4_CATALOGUE_MANAGEMENT.md`
- `docs/PHASE_4_CONTENT_MANAGEMENT.md`
- `docs/PHASE_4_MEDIA_SECURITY.md`
- `docs/PHASE_4_CACHE_INVALIDATION.md`
- `docs/PHASE_4_SECURITY_REPORT.md`
- `docs/PHASE_4_TEST_REPORT.md`
- `docs/PHASE_4_COMPLETION_REPORT.md`
- `docs/SITEMAP.md`, `docs/UI_COMPONENTS.md`
