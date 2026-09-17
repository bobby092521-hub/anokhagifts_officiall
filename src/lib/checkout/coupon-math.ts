import { Prisma, type DiscountType } from "@prisma/client";
import { roundMoney, zeroMoney } from "@/lib/checkout/money";

export function computeCouponDiscount(input: {
  discountType: DiscountType;
  discountValue: Prisma.Decimal;
  maximumDiscountAmount: Prisma.Decimal | null;
  eligibleSubtotal: Prisma.Decimal;
}): Prisma.Decimal {
  const eligible = roundMoney(input.eligibleSubtotal);
  if (eligible.lte(0)) return zeroMoney();

  let discount = zeroMoney();
  if (input.discountType === "PERCENTAGE") {
    discount = roundMoney(eligible.mul(input.discountValue).div(100));
  } else if (input.discountType === "FIXED_AMOUNT") {
    discount = roundMoney(input.discountValue);
  } else if (input.discountType === "FREE_SHIPPING") {
    return zeroMoney();
  }

  if (input.maximumDiscountAmount && discount.gt(input.maximumDiscountAmount)) {
    discount = roundMoney(input.maximumDiscountAmount);
  }
  if (discount.gt(eligible)) discount = eligible;
  if (discount.isNeg()) discount = zeroMoney();
  return discount;
}
