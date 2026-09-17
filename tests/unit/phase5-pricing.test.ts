import { describe, expect, it } from "vitest";
import { Prisma } from "@prisma/client";
import {
  calculateCartSubtotal,
  calculateLinePrice,
  serializeMoney,
} from "@/lib/cart/pricing";

describe("phase5 pricing", () => {
  it("uses decimal arithmetic and ignores float drift", () => {
    const line = calculateLinePrice({
      unitPrice: "199.99",
      quantity: 3,
      personalizationCharge: "50.00",
      giftWrapCharge: "49.00",
      giftWrapping: true,
    });
    expect(serializeMoney(line.lineSubtotal)).toBe("896.97");
  });

  it("excludes gift wrap charge when not selected", () => {
    const line = calculateLinePrice({
      unitPrice: "100.00",
      quantity: 2,
      personalizationCharge: "0",
      giftWrapCharge: "49.00",
      giftWrapping: false,
    });
    expect(serializeMoney(line.giftWrapCharge)).toBe("0.00");
    expect(serializeMoney(line.lineSubtotal)).toBe("200.00");
  });

  it("sums cart subtotal", () => {
    const a = calculateLinePrice({
      unitPrice: "10",
      quantity: 1,
      personalizationCharge: 0,
      giftWrapCharge: 0,
      giftWrapping: false,
    });
    const b = calculateLinePrice({
      unitPrice: "5.50",
      quantity: 2,
      personalizationCharge: 0,
      giftWrapCharge: 0,
      giftWrapping: false,
    });
    expect(serializeMoney(calculateCartSubtotal([a, b]))).toBe("21.00");
    expect(new Prisma.Decimal("21.00").equals(calculateCartSubtotal([a, b]))).toBe(true);
  });
});
