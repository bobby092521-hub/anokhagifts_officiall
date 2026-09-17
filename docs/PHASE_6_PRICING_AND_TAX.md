# Phase 6 — Pricing and Tax (GST foundation)

**Policy:** Catalogue prices are **tax-exclusive**. GST is calculated at checkout.  
**Requires professional GST/accounting review before production.**

## Formula (order)

1. Line: `(unitPrice + personalizationCharge + giftWrapCharge) * qty`  
2. Cart subtotal = sum(lines)  
3. Coupon discount allocated to eligible lines (not shipping/tax)  
4. Taxable value per line = line after allocated discount  
5. Tax per line at product `taxPercentage`  
6. Shipping charge (may be taxed if configured; default untaxed in Phase 6 unless setting says otherwise)  
7. Grand total = subtotal − discount + tax + shipping (+ COD surcharge if any)

## Place of supply

- Seller state: `SiteSetting` key `tax.seller_state_code` (required; block checkout if missing)  
- Destination: shipping address state code  
- Intra-state: CGST + SGST (half rate each)  
- Inter-state: IGST (full rate)  
- Never both IGST and CGST/SGST on the same component

## Rounding

- Decimal arithmetic via Prisma `Decimal`  
- Money rounded half-up to 2 decimal places (paise)  
- Line tax sums reconciled into order `taxAmount` / `taxBreakdown` JSON

## Snapshots

OrderItem stores `taxableValue`, `taxRatePercentage`, `cgstAmount`, `sgstAmount`, `igstAmount`, `taxAmount`.  
Historical orders are not recalculated from live catalogue tax.
