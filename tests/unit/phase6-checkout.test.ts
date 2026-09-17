import { calculateLineTax, summarizeTax } from "@/lib/checkout/tax-math";
import { computeCouponDiscount } from "@/lib/checkout/coupon-math";
import {
  canTransitionOrder,
  canTransitionPayment,
} from "@/lib/checkout/state-machine-rules";
import { validateIndianPin, resolveIndianState } from "@/lib/checkout/india";
import {
  generateGuestOrderAccessToken,
  hashGuestOrderAccessToken,
  guestOrderTokensMatch,
} from "@/lib/checkout/guest-token-crypto";
import {
  verifyRazorpayPaymentSignature,
  verifyRazorpayWebhookSignature,
} from "@/lib/payments/signatures";
import { createHmac } from "node:crypto";
import { amountToPaise, paiseToAmount, hashPricing, moneyEquals } from "@/lib/checkout/money";
import { Prisma } from "@prisma/client";
import { describe, expect, it } from "vitest";

describe("Phase 6 money / paise", () => {
  it("converts Decimal to exact paise", () => {
    expect(amountToPaise("199.99")).toBe(19999);
    expect(paiseToAmount(19999).toFixed(2)).toBe("199.99");
  });

  it("rejects negative amounts", () => {
    expect(() => amountToPaise("-1.00")).toThrow();
  });

  it("hashes pricing stably", () => {
    const a = hashPricing({ total: new Prisma.Decimal("10.00"), b: 1 });
    const b = hashPricing({ b: 1, total: "10.00" });
    expect(a).toBe(b);
  });

  it("compares money", () => {
    expect(moneyEquals("10.00", 10)).toBe(true);
  });
});

describe("Phase 6 GST", () => {
  it("uses CGST+SGST for intra-state", () => {
    const line = calculateLineTax({
      taxableValue: "100.00",
      taxRatePercentage: "18",
      sellerStateCode: "MH",
      destinationStateCode: "MH",
      lineKey: "1",
    });
    expect(line.supplyType).toBe("INTRA");
    expect(line.igstAmount.toFixed(2)).toBe("0.00");
    expect(line.cgstAmount.plus(line.sgstAmount).toFixed(2)).toBe(line.taxAmount.toFixed(2));
  });

  it("uses IGST for inter-state", () => {
    const line = calculateLineTax({
      taxableValue: "100.00",
      taxRatePercentage: "18",
      sellerStateCode: "MH",
      destinationStateCode: "KA",
      lineKey: "1",
    });
    expect(line.supplyType).toBe("INTER");
    expect(line.igstAmount.toFixed(2)).toBe("18.00");
    expect(line.cgstAmount.toFixed(2)).toBe("0.00");
  });

  it("summarizes order tax", () => {
    const lines = [
      calculateLineTax({
        taxableValue: "100",
        taxRatePercentage: "18",
        sellerStateCode: "MH",
        destinationStateCode: "MH",
      }),
    ];
    const summary = summarizeTax(lines, {
      sellerStateCode: "MH",
      destinationStateCode: "MH",
    });
    expect(summary.taxTotal.toFixed(2)).toBe("18.00");
  });
});

describe("Phase 6 coupons", () => {
  it("applies fixed and percentage with caps", () => {
    const fixed = computeCouponDiscount({
      discountType: "FIXED_AMOUNT",
      discountValue: new Prisma.Decimal(100),
      maximumDiscountAmount: null,
      eligibleSubtotal: new Prisma.Decimal(80),
    });
    expect(fixed.toFixed(2)).toBe("80.00");

    const pct = computeCouponDiscount({
      discountType: "PERCENTAGE",
      discountValue: new Prisma.Decimal(10),
      maximumDiscountAmount: new Prisma.Decimal(5),
      eligibleSubtotal: new Prisma.Decimal(100),
    });
    expect(pct.toFixed(2)).toBe("5.00");
  });
});

describe("Phase 6 state machines", () => {
  it("allows expected order transitions", () => {
    expect(canTransitionOrder("DRAFT", "PENDING_PAYMENT")).toBe(true);
    expect(canTransitionOrder("DRAFT", "CONFIRMED")).toBe(true);
    expect(canTransitionOrder("PENDING_PAYMENT", "CONFIRMED")).toBe(false);
    expect(canTransitionOrder("PAID", "CONFIRMED")).toBe(true);
  });

  it("allows expected payment transitions", () => {
    expect(canTransitionPayment("CREATED", "PENDING")).toBe(true);
    expect(canTransitionPayment("PENDING", "CAPTURED")).toBe(true);
    expect(canTransitionPayment("CAPTURED", "PENDING")).toBe(false);
  });
});

describe("Phase 6 India + guest access", () => {
  it("validates PIN and state", () => {
    expect(validateIndianPin("400001").ok).toBe(true);
    expect(validateIndianPin("000001").ok).toBe(false);
    expect(resolveIndianState("MH").ok).toBe(true);
    expect(resolveIndianState("Narnia").ok).toBe(false);
  });

  it("hashes guest tokens and matches", () => {
    const token = generateGuestOrderAccessToken();
    const hash = hashGuestOrderAccessToken(token);
    expect(guestOrderTokensMatch(token, hash)).toBe(true);
    expect(guestOrderTokensMatch("wrong", hash)).toBe(false);
  });
});

describe("Phase 6 Razorpay signatures", () => {
  it("verifies payment callback HMAC", () => {
    const secret = "test_secret";
    const orderId = "order_123";
    const paymentId = "pay_123";
    const signature = createHmac("sha256", secret)
      .update(`${orderId}|${paymentId}`)
      .digest("hex");
    expect(
      verifyRazorpayPaymentSignature({
        orderId,
        paymentId,
        signature,
        secret,
      }),
    ).toBe(true);
    expect(
      verifyRazorpayPaymentSignature({
        orderId,
        paymentId,
        signature: "deadbeef",
        secret,
      }),
    ).toBe(false);
  });

  it("verifies webhook HMAC over raw body", () => {
    const secret = "whsec";
    const body = '{"id":"evt_1","event":"payment.captured"}';
    const signature = createHmac("sha256", secret).update(body).digest("hex");
    expect(verifyRazorpayWebhookSignature(body, signature, secret)).toBe(true);
    expect(verifyRazorpayWebhookSignature(body, "nope", secret)).toBe(false);
  });
});
