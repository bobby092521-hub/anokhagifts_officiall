# Phase 2 Database Design — Anokha Gift

## Overview

Phase 2 introduces a versioned Prisma schema for the Anokha Gift e-commerce platform on MySQL/MariaDB database **`anokhagift_db`**.

- **ORM:** Prisma 6.19.0
- **Server:** MariaDB 10.4.32 (XAMPP) on `127.0.0.1:3306`
- **Table prefix:** `ag_`
- **Primary keys:** CUID strings for public-facing entities
- **Money:** `Decimal(12,2)` (never float)
- **Timestamps:** UTC `DateTime` (`created_at`, `updated_at`)

## Naming conventions

| Layer | Convention |
| --- | --- |
| Prisma models | PascalCase |
| Prisma fields | camelCase |
| MySQL tables | `ag_` + snake_case via `@@map` |
| MySQL columns | snake_case via `@map` |

## Enum domains

Core enums cover user status, catalogue status, cart/order/payment/shipment lifecycles, production workflow (decoupled from order status), personalization field types, CMS content status, audit actions, and webhook processing status.

Order lifecycle includes: `DRAFT` → `PENDING_PAYMENT` → `PAID` → fulfilment states → terminal states (`DELIVERED`, `CANCELLED`, `REFUNDED`, etc.).

Production lifecycle includes: `NOT_REQUIRED`, `PENDING`, `DESIGN_REVIEW`, `PRINTING`, `FRAMING`, `QUALITY_CHECK`, `READY_TO_PACK`, `COMPLETED`, etc.

## Domain groups

1. **Identity & access** — users, addresses, roles, permissions, mappings
2. **Catalogue** — categories (nested), collections, occasions, recipients, products, variants, media, junction tables
3. **Personalization** — templates, fields, product/variant mappings (versioned)
4. **Cart & wishlist** — guest/authenticated carts, fingerprinted cart lines
5. **Orders** — orders, immutable line snapshots, status history, production jobs
6. **Commerce ops** — coupons, payments, webhook events, refunds, shipments, tracking events
7. **Content & ops** — site settings, banners, pages, blog posts, contact submissions, newsletter subscribers, audit logs

## Money & tax

All commercial amounts (`basePrice`, `grandTotal`, `amount`, discounts, tax, shipping) use Prisma `Decimal` mapped to MySQL `DECIMAL(12,2)` or `DECIMAL(5,2)` for tax percentages.

## Soft delete

Optional `deletedAt` on users, categories, collections, and products. Financial and historical records are not soft-deleted by default.

## Public identifiers

- Users: `publicCustomerCode`
- Products: `publicCode` + slug
- Orders: `orderNumber`
- Variants: unique `sku`

Sequential internal IDs are not used in public URLs.

## Migration

Initial migration: `20260916062633_phase2_initial_data_foundation`

Applied via `prisma migrate dev` (development) / `prisma migrate deploy` (test/production).

## Deferred (Phase 3+)

- Storefront catalogue reads from DB
- Personalization editor UI
- Checkout, Razorpay, Shiprocket integrations
- Admin CRUD modules
