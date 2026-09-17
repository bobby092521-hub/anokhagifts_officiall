# Phase 6 — Webhook Security

## Endpoint

`POST /api/webhooks/razorpay`

## Steps

1. Read **raw** body bytes before JSON parse  
2. Verify `X-Razorpay-Signature` HMAC with `RAZORPAY_WEBHOOK_SECRET`  
3. Reject invalid signatures (non-2xx)  
4. Extract provider event id → unique `PaymentWebhookEvent.providerEventId`  
5. Store event type, payload hash, receivedAt, processStatus  
6. Process in transaction; mark PROCESSED  
7. Duplicate event id → return 2xx without re-applying effects  
8. Match provider order/payment ids to local `Payment`  
9. Validate amount (paise) and currency  
10. Prevent status regression  
11. Unrecognized events stored for investigation without breaking the handler  

No browser session required. Do not log secrets or full sensitive payloads.
