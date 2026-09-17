import "server-only";

import { Prisma } from "@prisma/client";
import type { EligibleCart } from "@/lib/checkout/eligibility";
import { calculateLinePrice } from "@/lib/cart/pricing";
import { validateCouponForCart, type CouponLineInput } from "@/lib/checkout/coupons";
import { quoteShipping } from "@/lib/checkout/shipping";
import {
  calculateLineTax,
  summarizeTax,
  loadSellerGstStateCode,
  isShippingTaxable,
} from "@/lib/checkout/tax";
import type { TaxOrderSummary } from "@/lib/checkout/tax-math";
import { resolveIndianState } from "@/lib/checkout/india";
import {
  hashPricing,
  roundMoney,
  serializeMoney,
  toDecimal,
  zeroMoney,
} from "@/lib/checkout/money";
import type { ShippingRuleSnapshot } from "@/lib/checkout/shipping";
import { evaluateCodEligibility } from "@/lib/checkout/cod";

export type CheckoutLineBreakdown = {
  cartItemId: string;
  productId: string;
  variantId: string;
  categoryIds: string[];
  quantity: number;
  unitPrice: string;
  personalizationCharge: string;
  giftWrapCharge: string;
  lineSubtotal: string;
  taxRatePercentage: string;
  discountAmount: string;
  taxableValue: string;
  cgstAmount: string;
  sgstAmount: string;
  igstAmount: string;
  taxAmount: string;
  lineTotal: string;
};

export type CheckoutTotalsBreakdown = {
  currency: string;
  lines: CheckoutLineBreakdown[];
  subtotal: string;
  discountAmount: string;
  couponCode: string | null;
  shippingAmount: string;
  shippingSnapshot: ShippingRuleSnapshot;
  tax: {
    taxableTotal: string;
    cgstTotal: string;
    sgstTotal: string;
    igstTotal: string;
    taxTotal: string;
    supplyType: "INTRA" | "INTER";
    sellerStateCode: string;
    destinationStateCode: string;
  };
  grandTotal: string;
  pricingHash: string;
  cod: { eligible: boolean; reasons: string[]; surcharge: string };
};

function allocateDiscount(
  lineSubtotals: Prisma.Decimal[],
  discount: Prisma.Decimal,
): Prisma.Decimal[] {
  const total = lineSubtotals.reduce((s, v) => s.plus(v), zeroMoney());
  if (total.lte(0) || discount.lte(0)) {
    return lineSubtotals.map(() => zeroMoney());
  }
  const allocations: Prisma.Decimal[] = [];
  let remaining = roundMoney(discount);
  for (let i = 0; i < lineSubtotals.length; i++) {
    const isLast = i === lineSubtotals.length - 1;
    if (isLast) {
      allocations.push(remaining);
      break;
    }
    const share = roundMoney(discount.mul(lineSubtotals[i]).div(total));
    const capped = Prisma.Decimal.min(share, lineSubtotals[i], remaining);
    allocations.push(capped);
    remaining = roundMoney(remaining.minus(capped));
  }
  return allocations;
}

/**
 * Server-authoritative checkout totals. Browser totals are ignored.
 */
export async function calculateCheckoutTotals(input: {
  cart: EligibleCart;
  shippingPinCode: string;
  shippingState: string;
  paymentMethod: "RAZORPAY" | "COD";
  couponCode?: string | null;
  userId?: string | null;
}): Promise<
  | { ok: true; breakdown: CheckoutTotalsBreakdown }
  | { ok: false; error: string; code?: string }
> {
  try {
    await loadSellerGstStateCode();
  } catch (e) {
    return {
      ok: false,
      code: "SELLER_GST_STATE_MISSING",
      error: e instanceof Error ? e.message : "Seller GST state missing",
    };
  }

  const dest = resolveIndianState(input.shippingState);
  if (!dest.ok) {
    return { ok: false, code: "INVALID_STATE", error: dest.error };
  }

  const priced = input.cart.items.map((item) => {
    const line = calculateLinePrice({
      unitPrice: item.unitPriceSnapshot,
      quantity: item.quantity,
      personalizationCharge: item.personalizationChargeSnapshot,
      giftWrapCharge: item.giftWrapChargeSnapshot,
      giftWrapping: item.giftWrapping,
    });
    return {
      item,
      line,
      categoryIds: item.product.categories.map((c) => c.categoryId),
      taxRate: toDecimal(item.product.taxPercentage ?? 0),
    };
  });

  const subtotal = roundMoney(
    priced.reduce((s, p) => s.plus(p.line.lineSubtotal), zeroMoney()),
  );

  let discountAmount = zeroMoney();
  let couponCode: string | null = null;
  if (input.couponCode?.trim()) {
    const couponLines: CouponLineInput[] = priced.map((p) => ({
      productId: p.item.productId,
      categoryIds: p.categoryIds,
      lineSubtotal: p.line.lineSubtotal,
    }));
    const couponResult = await validateCouponForCart({
      code: input.couponCode,
      lines: couponLines,
      userId: input.userId,
    });
    if (!couponResult.ok) {
      return { ok: false, code: couponResult.code, error: couponResult.error };
    }
    discountAmount = couponResult.discountAmount;
    couponCode = couponResult.coupon.code;
  }

  const eligibleFlags = priced.map((p) => {
    // When no coupon, all lines keep full subtotal for allocation base = 0 discount
    return p.line.lineSubtotal;
  });
  const discountAlloc = allocateDiscount(eligibleFlags, discountAmount);

  const merchandiseAfterDiscount = roundMoney(subtotal.minus(discountAmount));

  const shipping = await quoteShipping({
    pinCode: input.shippingPinCode,
    merchandiseSubtotalAfterDiscount: merchandiseAfterDiscount,
    paymentMethod: input.paymentMethod,
  });
  if ("ok" in shipping && shipping.ok === false) {
    return { ok: false, code: "SHIPPING_UNAVAILABLE", error: shipping.error };
  }
  const shippingQuote = shipping as import("@/lib/checkout/shipping").ShippingQuote;

  const taxLines = priced.map((p, idx) => ({
    lineKey: p.item.id,
    taxableValue: roundMoney(p.line.lineSubtotal.minus(discountAlloc[idx] ?? zeroMoney())),
    taxRatePercentage: p.taxRate,
  }));

  const shippingTaxable = await isShippingTaxable();
  if (shippingTaxable && shippingQuote.totalShipping.gt(0)) {
    taxLines.push({
      lineKey: "__shipping__",
      taxableValue: shippingQuote.totalShipping,
      taxRatePercentage: toDecimal(18),
    });
  }

  const sellerStateCode = await loadSellerGstStateCode();
  const taxLineResults = taxLines.map((line) =>
    calculateLineTax({
      lineKey: line.lineKey,
      taxableValue: line.taxableValue,
      taxRatePercentage: line.taxRatePercentage,
      sellerStateCode,
      destinationStateCode: dest.state.code,
    }),
  );
  const tax: TaxOrderSummary = summarizeTax(taxLineResults, {
    sellerStateCode,
    destinationStateCode: dest.state.code,
  });

  const grandTotal = roundMoney(
    merchandiseAfterDiscount.plus(tax.taxTotal).plus(shippingQuote.totalShipping),
  );

  const cod = await evaluateCodEligibility({
    pinCode: input.shippingPinCode,
    grandTotal,
    cart: input.cart,
  });

  const lines: CheckoutLineBreakdown[] = priced.map((p, idx) => {
    const taxLine = tax.lines.find((t) => t.lineKey === p.item.id)!;
    const disc = discountAlloc[idx] ?? zeroMoney();
    const lineTotal = roundMoney(
      p.line.lineSubtotal.minus(disc).plus(taxLine.taxAmount),
    );
    return {
      cartItemId: p.item.id,
      productId: p.item.productId,
      variantId: p.item.variantId,
      categoryIds: p.categoryIds,
      quantity: p.line.quantity,
      unitPrice: serializeMoney(p.line.unitPrice),
      personalizationCharge: serializeMoney(p.line.personalizationCharge),
      giftWrapCharge: serializeMoney(p.line.giftWrapCharge),
      lineSubtotal: serializeMoney(p.line.lineSubtotal),
      taxRatePercentage: p.taxRate.toFixed(2),
      discountAmount: serializeMoney(disc),
      taxableValue: serializeMoney(taxLine.taxableValue),
      cgstAmount: serializeMoney(taxLine.cgstAmount),
      sgstAmount: serializeMoney(taxLine.sgstAmount),
      igstAmount: serializeMoney(taxLine.igstAmount),
      taxAmount: serializeMoney(taxLine.taxAmount),
      lineTotal: serializeMoney(lineTotal),
    };
  });

  const breakdown: CheckoutTotalsBreakdown = {
    currency: input.cart.currency,
    lines,
    subtotal: serializeMoney(subtotal),
    discountAmount: serializeMoney(discountAmount),
    couponCode,
    shippingAmount: serializeMoney(shippingQuote.totalShipping),
    shippingSnapshot: shippingQuote.snapshot,
    tax: {
      taxableTotal: serializeMoney(tax.taxableTotal),
      cgstTotal: serializeMoney(tax.cgstTotal),
      sgstTotal: serializeMoney(tax.sgstTotal),
      igstTotal: serializeMoney(tax.igstTotal),
      taxTotal: serializeMoney(tax.taxTotal),
      supplyType: tax.supplyType,
      sellerStateCode: tax.sellerStateCode,
      destinationStateCode: tax.destinationStateCode,
    },
    grandTotal: serializeMoney(grandTotal),
    pricingHash: "",
    cod: {
      eligible: cod.eligible,
      reasons: cod.reasons,
      surcharge: serializeMoney(shippingQuote.codSurcharge),
    },
  };
  breakdown.pricingHash = hashPricing({
    currency: breakdown.currency,
    lines: breakdown.lines,
    subtotal: breakdown.subtotal,
    discountAmount: breakdown.discountAmount,
    couponCode: breakdown.couponCode,
    shippingAmount: breakdown.shippingAmount,
    tax: breakdown.tax,
    grandTotal: breakdown.grandTotal,
    paymentMethod: input.paymentMethod,
  });

  return { ok: true, breakdown };
}
