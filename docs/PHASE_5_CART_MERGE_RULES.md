# Phase 5 — Cart Merge Rules

Implementation: `src/lib/cart/merge.ts`

## Trigger

Customer login / registration when a guest cookie is present.

## Algorithm (transactional)

1. Load guest ACTIVE cart by `sessionToken` hash.
2. Load or create customer ACTIVE cart (same currency).
3. For each guest line:
   - Revalidate product/variant availability.
   - Match fingerprint on customer cart → increment quantity (cap `MAX_CART_LINE_QUANTITY`).
   - Else copy line to customer cart.
4. Reassign personalization uploads/previews owned by guest hash to `userId`.
5. Mark guest cart `CONVERTED`, set `mergedIntoCartId`.
6. Clear guest cookie.
7. Write audit log (no PII in metadata).

## Idempotency

If guest cart is already `CONVERTED`, merge is a no-op.
