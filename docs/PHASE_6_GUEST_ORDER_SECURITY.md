# Phase 6 — Guest Order Security

## Principles

- Do **not** authorize by public order number alone  
- High-entropy opaque access token (≥ 32 bytes random)  
- Store **SHA-256 hash** only (`Order.guestAccessTokenHash`)  
- Prefer HttpOnly Secure SameSite cookie for immediate post-checkout access  
- Future: signed email links (provider not required in Phase 6)  
- Never log raw guest tokens  

## Authenticated customers

Orders linked via `userId`; ownership enforced server-side.

## Later registration

Matching email alone must **not** auto-attach historical guest orders without an explicit verified claim flow (deferred).

## Confirmation route

`/order-confirmation/[publicReference]` checks session ownership **or** valid guest token cookie/hash match.
