# Phase 6 — Razorpay Integration

## Environment

```
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=
RAZORPAY_MODE=test
```

- Never commit real credentials  
- Only Key ID may be sent to the browser  
- Reject live mode when `NODE_ENV=development` unless explicitly overridden  
- Validate secrets when payment features initialize  

## Server order creation

- Amount = server grand total → exact paise (`Decimal * 100`, integer check)  
- Currency INR  
- Unique receipt tied to checkout attempt / payment public id  
- Store `providerOrderId` unique on `Payment`  
- Reuse existing valid provider order on idempotent retry  
- Creating a provider order does **not** mark payment successful  

## Client checkout

Browser receives: Key ID, order ID, amount, currency, name, description, prefill, local attempt ref.  
Razorpay Checkout handles card/UPI — Anokha Gift never collects PAN/CVV/UPI PIN.

## Verification

HMAC SHA256 of `orderId|paymentId` with Key Secret; constant-time compare.  
Finalize only after verify or verified webhook.

## Dashboard

Webhook URL (production HTTPS): `POST /api/webhooks/razorpay`  
Events: `payment.captured`, `payment.failed`, `order.paid` (and related).  

## PCI note

Using Razorpay Checkout does **not** by itself make Anokha Gift PCI compliant. Sensitive payment data must remain in Razorpay-hosted UI only.
