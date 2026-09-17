# Phase 6 — Shipping Charge Rules (internal)

No Shiprocket. Server-side only.

## Settings keys

| Key | Purpose |
| --- | --- |
| `shipping.flat_charge_inr` | Base flat charge |
| `shipping.free_threshold_inr` | Free shipping when merchandise subtotal ≥ threshold |
| `shipping.denied_pin_codes` | JSON array of blocked PINs |
| `shipping.cod_surcharge_inr` | Extra charge when COD selected |

## Algorithm

1. Deny if PIN in deny list → eligibility error (not silent)  
2. Compute merchandise subtotal (after product discount allocation, before tax)  
3. If subtotal ≥ free threshold → shipping = 0  
4. Else shipping = flat charge  
5. If COD → add COD surcharge  
6. Store explanation in `Order.shippingRuleSnapshot`

## Notes

- Weight/dimensions validated for sanity; Phase 6 does not claim courier capacity  
- Final dispatch/courier allocation is Phase 7  
- Browser shipping amounts ignored  
