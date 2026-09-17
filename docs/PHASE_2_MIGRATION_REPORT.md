# Phase 2 Migration Report — Anokha Gift

## Discovery summary

| Item | Value |
| --- | --- |
| Host | `127.0.0.1` |
| Port | `3306` |
| Database | `anokhagift_db` |
| Server | MariaDB **10.4.32-MariaDB** (XAMPP, `E:\xampp\mysql`) |
| Pre-migration tables | **0** |
| Charset (database) | `utf8mb4` |
| Collation (database) | `utf8mb4_general_ci` (existing) |
| Migration tables charset | `utf8mb4` / `utf8mb4_unicode_ci` (Prisma SQL) |

## Safety check

- Read-only inspection performed before migration
- No existing user tables overwritten
- No database rename/drop
- No `prisma migrate reset`
- No `prisma db push` substitute

## Migration

| Property | Value |
| --- | --- |
| Name | `20260916062633_phase2_initial_data_foundation` |
| Path | `prisma/migrations/20260916062633_phase2_initial_data_foundation/migration.sql` |
| Status | Applied successfully |
| Prisma migrate status | **Database schema is up to date** |

## SQL review highlights

- Creates **42** `ag_*` application tables + `_prisma_migrations`
- Uses `DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci` on created tables
- Does **not** drop database or unrelated tables
- Defines foreign keys, unique indexes, and enums as per schema

## Post-migration inventory

**Total tables in `anokhagift_db`:** 43 (42 `ag_*` + `_prisma_migrations`)

See `docs/PHASE_2_COMPLETION_REPORT.md` for the full table list.

## Test database

- Created `anokhagift_test_db` (`utf8mb4` / `utf8mb4_unicode_ci`)
- Same migration deployed with `prisma migrate deploy`
- Destructive integration tests target **test DB only**

## Commands used

```bash
npx prisma format
npx prisma validate
npx prisma generate
npx prisma migrate dev --name phase2_initial_data_foundation
npx prisma migrate status
npx prisma migrate deploy   # against anokhagift_test_db
```

## Warnings

1. Server is **MariaDB 10.4.x**, not MySQL 8 — compatible with Prisma `mysql` provider but document for production parity.
2. Database-level collation remains `utf8mb4_general_ci` while new tables use `utf8mb4_unicode_ci`.
3. Prisma `package.json#prisma` seed config deprecation notice (Prisma 7 config migration future work).
4. Local TLS certificate issue required `NODE_OPTIONS=--use-system-ca` for Prisma engine downloads on this machine.
