# Phase 5 — Guest Cart Security

## Cookie

- Name: `ag_guest_cart` (`GUEST_CART_COOKIE`)
- Attributes: `HttpOnly`, `SameSite=Lax`, `Secure` in production, ~30-day `maxAge`
- Value: high-entropy token from `generateGuestCartToken()` (32+ bytes, base64url)

## Database

- Store only `hashGuestCartToken(raw)` in `Cart.sessionToken`
- Never authorize cart mutations by cart UUID alone — always resolve identity from session or verified guest hash

## Rotation

After guest-to-customer merge, the guest cookie is cleared and the guest cart is marked `CONVERTED`.

## Threat model notes

- Stolen guest cookie grants cart access until expiry or merge — treat like session fixation; use HTTPS in production
- No PII in guest cart cookie
- Audit logs for merge events omit raw tokens
