# Phase 7 — Test report (stub)

**Date:** 2026-09-17  
**Scope:** Unit tests under `tests/unit/phase7-*.test.ts`

## Unit

| Suite | Status |
| --- | --- |
| `phase7-state-machines.test.ts` | Run via `npm test` |
| `phase7-package.test.ts` | Run via `npm test` |
| `phase7-shiprocket-mapper.test.ts` | Run via `npm test` |
| `phase7-webhook-auth.test.ts` | Run via `npm test` |
| `phase7-refund-balance.test.ts` | Run via `npm test` |
| `phase7-production-transitions.test.ts` | Run via `npm test` |
| `phase7-notification-template-escape.test.ts` | Run via `npm test` |

## Integration / E2E

- Deferred: Shiprocket live sandbox, Razorpay refund webhook replay (requires credentials).
- Re-seed after deploy: `npm run db:seed` for Phase 7 permissions and templates.

## Commands

```bash
npm run typecheck
npm test
```
