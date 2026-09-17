# Phase 7 — Shiprocket integration

- Adapter: `src/lib/shipping/shiprocket/*`
- Domain uses `getShippingProvider()` only (mock when `SHIPROCKET_ENABLED=false`).
- Auth: login JWT cached ~9 days.
- Webhooks: `x-api-key` header vs `SHIPROCKET_WEBHOOK_SECRET` (timing-safe compare).
- Live writes gated by `allowWrites` (disabled in dev + live mode combo).

See `PHASE_7_IMPACT_REPORT.md` for security notes.
