# Phase 7 — Tax invoice

- `allocateInvoiceNumber` — series `AG` (`InvoiceSequence`).
- `generateTaxInvoice` — payment/status gates; minimal PDF snapshot; `storageKey` under `.data/invoices/`.
- Download: `GET /api/documents/invoice/[id]` (owner, guest cookie token, or `invoice.view`).
- **Legal:** GST invoice layout requires professional review before production use.
