import { describe, expect, it } from "vitest";
import { Prisma } from "@prisma/client";

function allocateDiscount(
  lineSubtotals: Prisma.Decimal[],
  discount: Prisma.Decimal,
): Prisma.Decimal[] {
  const zero = new Prisma.Decimal(0);
  const total = lineSubtotals.reduce((s, v) => s.plus(v), zero);
  if (total.lte(0) || discount.lte(0)) return lineSubtotals.map(() => zero);
  const allocations: Prisma.Decimal[] = [];
  let remaining = discount.toDecimalPlaces(2, Prisma.Decimal.ROUND_HALF_UP);
  for (let i = 0; i < lineSubtotals.length; i++) {
    const isLast = i === lineSubtotals.length - 1;
    if (isLast) {
      allocations.push(remaining);
      break;
    }
    const share = discount
      .mul(lineSubtotals[i])
      .div(total)
      .toDecimalPlaces(2, Prisma.Decimal.ROUND_HALF_UP);
    const capped = Prisma.Decimal.min(share, lineSubtotals[i], remaining);
    allocations.push(capped);
    remaining = remaining.minus(capped).toDecimalPlaces(2, Prisma.Decimal.ROUND_HALF_UP);
  }
  return allocations;
}

describe("Phase 6 discount allocation", () => {
  it("allocates without exceeding lines or discount", () => {
    const lines = [new Prisma.Decimal(60), new Prisma.Decimal(40)];
    const allocated = allocateDiscount(lines, new Prisma.Decimal(30));
    const sum = allocated.reduce((s, v) => s.plus(v), new Prisma.Decimal(0));
    expect(sum.toFixed(2)).toBe("30.00");
    expect(allocated[0].lte(60)).toBe(true);
    expect(allocated[1].lte(40)).toBe(true);
  });
});
