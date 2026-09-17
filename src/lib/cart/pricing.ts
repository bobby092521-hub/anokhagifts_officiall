import { Prisma } from "@prisma/client";
import { DEFAULT_GIFT_WRAP_CHARGE } from "@/lib/cart/config";

export type LinePriceInput = {
  unitPrice: Prisma.Decimal | string | number;
  quantity: number;
  personalizationCharge: Prisma.Decimal | string | number;
  giftWrapCharge: Prisma.Decimal | string | number;
  giftWrapping: boolean;
};

export type LinePriceResult = {
  unitPrice: Prisma.Decimal;
  personalizationCharge: Prisma.Decimal;
  giftWrapCharge: Prisma.Decimal;
  quantity: number;
  lineSubtotal: Prisma.Decimal;
};

function d(value: Prisma.Decimal | string | number): Prisma.Decimal {
  return value instanceof Prisma.Decimal ? value : new Prisma.Decimal(value);
}

/** Round money to 2 decimal places (half-up via Decimal). */
export function roundMoney(value: Prisma.Decimal): Prisma.Decimal {
  return value.toDecimalPlaces(2, Prisma.Decimal.ROUND_HALF_UP);
}

export function calculateLinePrice(input: LinePriceInput): LinePriceResult {
  const unitPrice = roundMoney(d(input.unitPrice));
  const personalizationCharge = roundMoney(d(input.personalizationCharge));
  const giftWrapCharge = input.giftWrapping
    ? roundMoney(d(input.giftWrapCharge))
    : new Prisma.Decimal(0);
  const qty = Math.max(1, Math.floor(input.quantity));
  const perUnit = unitPrice.plus(personalizationCharge).plus(giftWrapCharge);
  const lineSubtotal = roundMoney(perUnit.mul(qty));
  return {
    unitPrice,
    personalizationCharge,
    giftWrapCharge,
    quantity: qty,
    lineSubtotal,
  };
}

export function calculateCartSubtotal(lines: LinePriceResult[]): Prisma.Decimal {
  return roundMoney(
    lines.reduce((sum, line) => sum.plus(line.lineSubtotal), new Prisma.Decimal(0)),
  );
}

export function serializeMoney(value: Prisma.Decimal): string {
  return roundMoney(value).toFixed(2);
}

export function parseGiftWrapCharge(settingValue: string | null | undefined): Prisma.Decimal {
  const raw = settingValue?.trim() || DEFAULT_GIFT_WRAP_CHARGE;
  try {
    const value = new Prisma.Decimal(raw);
    if (value.isNeg()) return new Prisma.Decimal(DEFAULT_GIFT_WRAP_CHARGE);
    return roundMoney(value);
  } catch {
    return new Prisma.Decimal(DEFAULT_GIFT_WRAP_CHARGE);
  }
}
