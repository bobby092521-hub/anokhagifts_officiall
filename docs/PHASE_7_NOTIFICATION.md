# Phase 7 — Notifications

- Templates seeded by code (EMAIL, `{{orderNumber}}` placeholders).
- Outbox: dedupe keys, retry/backoff, dead letter after 5 attempts.
- Provider: `NOTIFICATION_PROVIDER` (log/preview default).
- Worker: `npm run jobs:notifications`.
- Admin: `/dashadmin/notifications` (`notification.view`, `notification.retry`).
