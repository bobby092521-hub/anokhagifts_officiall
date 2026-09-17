import { describe, expect, it } from "vitest";
import { roundMoney, toDecimal } from "@/lib/checkout/money";

/** Pure mirror of refundable balance reservation rules (see computeRefundableBalance). */
function remainingRefundable(
  paymentAmount: string,
  refunds: Array<{ amount: string; status: string }>,
): string {
  const active = new Set([
    "REQUESTED",
    "PENDING",
    "PROCESSING",
    "PROCESSED",
    "MANUAL_REVIEW",
  ]);
  let reserved = toDecimal(0);
  for (const r of refunds) {
    if (active.has(r.status)) {
      reserved = reserved.add(r.amount);
    }
  }
  return roundMoney(toDecimal(paymentAmount).sub(reserved)).toFixed(2);
}

describe("Phase 7 refund balance (pure)", () => {
  it("subtracts active refunds from captured payment", () => {
    expect(
      remainingRefundable("1000.00", [{ amount: "200.00", status: "PROCESSING" }]),
    ).toBe("800.00");
  });

  it("ignores cancelled refunds", () => {
    expect(
      remainingRefundable("500.00", [
        { amount: "100.00", status: "CANCELLED" },
        { amount: "50.00", status: "PENDING" },
      ]),
    ).toBe("450.00");
  });

  it("returns zero when fully reserved", () => {
    expect(
      remainingRefundable("100.00", [{ amount: "100.00", status: "PROCESSED" }]),
    ).toBe("0.00");
  });
});
