# Phase 6 — Impact Report

**Date:** 2026-09-16  
**Database:** `anokhagift_db`  
**Tables before Phase 6:** 48  
**Migrations:** phase2–phase5 applied  
**Razorpay npm:** `razorpay@2.9.8` (pin compatible stable)

---

## 1. Existing models reused

| Model | Use |
| --- | --- |
| `Order` / `OrderItem` / `OrderStatusHistory` | Order placement + immutable snapshots + history |
| `Payment` / `PaymentWebhookEvent` | Razorpay + COD payment records; webhook idempotency |
| `Coupon` / `CouponUsage` | Validation; usage finalized on success |
| `Cart` / `CartItem` | Checkout source; convert on success |
| `Address` / `User` | Authenticated address selection |
| `Product` / `ProductVariant` | Revalidation + inventory |
| Phase 5 personalization uploads/previews | Preserve on order |
| `AuditLog` | Checkout/payment events |
| `SiteSetting` | Seller GST state, shipping/COD rules |
| `Refund` | Schema only — **no refund processing** |

---

## 2. Additive schema changes

1. **`CheckoutAttempt`** — idempotency key, cart, identity, pricing/cart hashes, method, amount, status, expiry, order/payment links  
2. **`InventoryReservation`** — variant qty, attempt link, status, expiry  
3. **`CouponReservation`** — pending coupon hold (avoid weakening `CouponUsage.orderId` NOT NULL)  
4. **`Order`** — `guestAccessTokenHash`, `cartId`, `checkoutAttemptId`, `paymentMethodSnapshot`, `taxBreakdown` Json, `shippingRuleSnapshot` Json, `pricingHash`, `customerNameSnapshot`  
5. **`OrderItem`** — tax rate, CGST/SGST/IGST, personalization/gift-wrap charges, template id/code, approval hash/timestamp, gift wrap/message  
6. **`Payment`** — `EXPIRED` enum value; `reconciliationStatus` / `needsReview`  
7. **Permissions** — `order.view`, `payment.view`, `payment.reconcile` (Super Admin + ORDER_MANAGER; not Content/Catalogue)

---

## 3. Checkout flow

Cart validate → contact/addresses → coupon → tax/shipping → review → Razorpay or COD → attempt + order/payment → confirmation.

Routes: `/checkout`, `/checkout/address`, `/checkout/review`, `/checkout/payment`, `/checkout/result`, `/order-confirmation/[ref]`.

---

## 4. Online payment flow

Eligibility → CheckoutAttempt → Order DRAFT/PENDING_PAYMENT → Payment CREATED → Razorpay order → client checkout → signature verify and/or webhook → CAPTURED → Order PAID/CONFIRMED → inventory finalize → coupon finalize → cart CONVERTED.

---

## 5. COD flow

Eligibility → Attempt → Order CONFIRMED (placed unpaid) → Payment COD/PENDING → inventory per policy → cart CONVERTED. No captured payment.

---

## 6. Order / payment states (mapped to schema)

**Order:** DRAFT → PENDING_PAYMENT → PAID → CONFIRMED; PENDING_PAYMENT → PAYMENT_FAILED; COD: DRAFT → CONFIRMED. Fulfilment states exist but unused in Phase 6.

**Payment:** CREATED → PENDING → CAPTURED | FAILED | CANCELLED | EXPIRED; COD stays PENDING.

---

## 7. Inventory

Short-lived `InventoryReservation` on Razorpay attempt; finalize on capture; release on fail/expiry. COD deduct/reserve at placement. Made-to-order skips stock reservation.

---

## 8. Coupons

Validate ACTIVE window/limits/rules; `CouponReservation` until success; finalize `CouponUsage` on COD place / payment capture; release on fail. Concurrent-safe via unique constraints + transactions.

---

## 9. Guest orders

High-entropy access token; store hash on Order; HttpOnly cookie; never authorize by order number alone.

---

## 10. GST / shipping

Tax-exclusive catalogue prices + product `taxPercentage`; seller state from settings; destination state → CGST+SGST vs IGST. Internal shipping: flat / free-above / PIN deny / COD surcharge via settings JSON. **Requires professional GST review before production.**

---

## 11. Webhook idempotency

Raw-body HMAC verify; unique `providerEventId`; process once; amount/currency match; no status regression.

---

## 12. Risks & deferred

| Risk | Mitigation |
| --- | --- |
| No Razorpay credentials in CI | Mock unit tests; manual Test Mode if keys present |
| GST legal correctness | Documented foundation; block if seller state missing |
| Inventory races | Conditional updates + reservations |
| Phase 7 | No Shiprocket/refunds/fulfilment UI mutations |

---

*Impact report complete. Implementation may proceed.*
