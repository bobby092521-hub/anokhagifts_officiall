# Phase 4 — Security Report

## Controls implemented

- bcrypt password hashing (cost 12)
- HTTP-only session cookies; Secure in production
- DB-backed session revocation (`AuthSession`)
- Hashed single-use auth tokens
- Generic login/forgot-password messages (anti-enumeration)
- Safe internal redirects only
- Server-side RBAC (`assertPermission`) beyond middleware
- Address ownership scoping
- Public settings allowlist
- Audit log scrubbing of sensitive keys
- Security headers (X-Content-Type-Options, Referrer-Policy, X-Frame-Options, Permissions-Policy; HSTS in production)
- Admin `noindex` metadata + X-Robots-Tag
- Local media upload hardening

## Rate limiting

In-memory only — **not** production-distributed.

## Warnings

- Next.js middleware → proxy deprecation warning (Next 16)
- No CSP `Content-Security-Policy` full policy yet (avoid breaking app without dedicated CSP testing)
- Email provider not configured; verification/reset links only in non-production responses
- Local disk media not production-ready

## Not in Phase 4

Social login, OTP, 2FA, Redis rate limits, payment/shipping secrets UI.
