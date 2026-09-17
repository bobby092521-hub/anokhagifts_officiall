# Phase 2 Entity Relationships — Anokha Gift

## Identity & access

```text
User 1—* Address
User *—* Role (via UserRole)
Role *—* Permission (via RolePermission)
User 1—* AuditLog (actor)
```

**Deletion policy**

- `Address` → cascade with user (customer address book)
- `UserRole` → cascade with user; role restricted
- Financial/audit records → restrict or set null (no cascade delete of orders/payments)

## Catalogue

```text
Category (self-referencing parent/children)
Product 1—* ProductVariant
Product 1—* ProductMedia
Product *—* Category / Collection / Occasion / Recipient (junction tables)
Product/Variant *—* PersonalizationTemplate (ProductPersonalizationTemplate)
```

**Deletion policy**

- Variant/media/junction rows cascade with product where safe
- Personalization template mapping restricts template delete if referenced

## Personalization

```text
PersonalizationTemplate 1—* PersonalizationField
PersonalizationTemplate *—* Product / Variant
```

Template `version` preserved for historical order reproduction via order item snapshots.

## Cart & wishlist

```text
User 0—1 * Cart (guest sessionToken)
Cart 1—* CartItem → Product + Variant
User 1—* Wishlist 1—* WishlistItem → Product (+ optional Variant)
```

Cart lines deduplicated by `(cartId, variantId, customizationFingerprint)`.

## Orders & production

```text
User 0—1 Order 1—* OrderItem
Order 1—* OrderStatusHistory
OrderItem 1—* ProductionJob
Order 1—* Payment / Refund / Shipment / CouponUsage
Shipment 1—* ShipmentTrackingEvent
```

Order items store immutable snapshots (name, SKU, prices, personalization JSON, template version).

**Order status** and **production status** are independent fields.

## Payments & webhooks

```text
Payment 1—* Refund
PaymentWebhookEvent (standalone idempotency by providerEventId)
```

Unique indexes on provider order/payment/refund IDs.

## Content

Standalone CMS-style entities: `SiteSetting`, `Banner`, `Page`, `BlogPost`, `ContactSubmission`, `NewsletterSubscriber`.

No secrets stored in `SiteSetting` values.
