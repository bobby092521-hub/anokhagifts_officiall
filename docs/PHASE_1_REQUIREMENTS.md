# Phase 1 Requirements — Anokha Gift

## Objective

Deliver a professional, responsive UI foundation and visual prototype for the Anokha Gift customer storefront. No live commerce, database writes, payments or admin CRUD.

## Scope included

- Next.js App Router + TypeScript + Tailwind CSS project foundation
- Brand design tokens and typography (Playfair Display + Inter)
- Global layout: announcement bar, header, mobile drawer, footer, newsletter, WhatsApp help placeholder
- Reusable UI components (buttons, cards, states, forms, breadcrumbs)
- Homepage prototype with local mock data only
- Development-only `/style-guide`
- Polished “Coming in a later phase” placeholders for planned routes including `/dashadmin`
- SEO foundation (metadata, robots, sitemap, schema placeholders)
- Project documentation under `docs/`

## Scope excluded

- MySQL schema create/alter/delete/migrate
- Prisma migrations or seed data
- Razorpay / payment checkout
- Shipping/logistics API integration
- Real authentication
- Real admin CRUD
- Copying Frame Bazaar assets, copy or exact layouts

## Brand constraints

- Brand name: **Anokha Gift**
- Tagline: **Thoughtful Gifts • Happy Moments**
- Do not display “Thoughts Ful Gift”
- Primary: royal blue `#0736A4`
- CTA highlight: golden orange `#D78A08`
- Trust/success: emerald `#006C5C`
- Purple `#6823A3` as restrained accent only

## Acceptance criteria

1. Homepage loads with all required sections
2. `/style-guide` loads and is not in public nav
3. Placeholder routes do not 404
4. Responsive from 360px to 1440px without horizontal overflow
5. Keyboard-accessible navigation and visible focus states
6. Lint, TypeScript check and production build succeed
7. Database remains untouched

## Database safety

Phase 1 must not create, delete, rename, migrate or alter any database or table, and must not insert seed data.
