# Phase 2 Seeding — Anokha Gift

## Command

```bash
npm run db:seed
```

Configured via `package.json`:

```json
"prisma": { "seed": "tsx prisma/seed.ts" }
```

## Idempotency

Seed uses `upsert` / composite unique keys. Running twice must not duplicate:

- Roles
- Permissions
- Role-permission mappings
- Categories, occasions, recipients, collections
- Development products & variants (stable slugs/SKUs)
- Personalization template + fields
- Site settings

Verified in Phase 2 verification (two consecutive seed runs + read-only count checks).

## Seeded roles

- `SUPER_ADMIN`
- `CATALOGUE_MANAGER`
- `ORDER_MANAGER`
- `DESIGNER`
- `PRODUCTION`
- `ACCOUNTS`
- `DISPATCH`
- `CUSTOMER_SUPPORT`
- `CUSTOMER`

## Seeded catalogue (development)

- Categories: photo frames, LED frames, mugs
- Occasions: birthday, anniversary, wedding, baby, housewarming, festivals
- Recipients: for-her, for-him, couples, parents, kids, friends
- Collections: new-arrivals, best-sellers, wedding-gifts, gifts-under-999
- Products (prefixed `[DEV]` / slugs `dev-*`):
  - `dev-classic-photo-frame` / SKU `DEV-FRAME-001-STD`
  - `dev-message-mug` / SKU `DEV-MUG-001-STD`
  - `dev-led-memory-frame` / SKU `DEV-LED-001-STD`
- Personalization template: `DEV_FRAME_V1` with photo + message fields

## Site settings (public where noted)

- `brand.name`, `brand.tagline`
- `shipping.free_threshold_inr`
- `support.whatsapp`
- `catalogue.show_dev_samples` (private)

## Optional admin seed

Set **both** in local `.env` only:

```env
SEED_ADMIN_EMAIL=
SEED_ADMIN_PASSWORD=
```

Password is bcrypt-hashed. If either value is missing, admin creation is skipped.

## Explicitly NOT seeded

- Real customer PII
- Orders, payments, shipments, refunds
- Coupons in active use
- Production jobs

## Production note

Do **not** auto-run development catalogue seed in production deployments.
