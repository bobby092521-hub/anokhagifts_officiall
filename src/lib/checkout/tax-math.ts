import { Prisma } from "@prisma/client";
import { TAX_POLICY } from "@/lib/checkout/config";
import { roundMoney, toDecimal, zeroMoney } from "@/lib/checkout/money";

export type TaxLineResult = {
  lineKey: string;
  taxableValue: Prisma.Decimal;
  taxRatePercentage: Prisma.Decimal;
  cgstAmount: Prisma.Decimal;
  sgstAmount: Prisma.Decimal;
  igstAmount: Prisma.Decimal;
  taxAmount: Prisma.Decimal;
  supplyType: "INTRA" | "INTER";
};

export type TaxOrderSummary = {
  policy: typeof TAX_POLICY;
  sellerStateCode: string;
  destinationStateCode: string;
  supplyType: "INTRA" | "INTER";
  taxableTotal: Prisma.Decimal;
  cgstTotal: Prisma.Decimal;
  sgstTotal: Prisma.Decimal;
  igstTotal: Prisma.Decimal;
  taxTotal: Prisma.Decimal;
  lines: TaxLineResult[];
};

export function calculateLineTax(input: {
  taxableValue: Prisma.Decimal | string | number;
  taxRatePercentage: Prisma.Decimal | string | number;
  sellerStateCode: string;
  destinationStateCode: string;
  lineKey?: string;
}): TaxLineResult {
  const taxableValue = roundMoney(toDecimal(input.taxableValue));
  const taxRatePercentage = toDecimal(input.taxRatePercentage);
  const supplyType =
    input.sellerStateCode.toUpperCase() === input.destinationStateCode.toUpperCase()
      ? "INTRA"
      : "INTER";

  const taxAmount = roundMoney(taxableValue.mul(taxRatePercentage).div(100));
  let cgstAmount = zeroMoney();
  let sgstAmount = zeroMoney();
  let igstAmount = zeroMoney();

  if (taxAmount.gt(0)) {
    if (supplyType === "INTRA") {
      cgstAmount = roundMoney(taxAmount.div(2));
      sgstAmount = roundMoney(taxAmount.minus(cgstAmount));
    } else {
      igstAmount = taxAmount;
    }
  }

  return {
    lineKey: input.lineKey ?? "line",
    taxableValue,
    taxRatePercentage,
    cgstAmount,
    sgstAmount,
    igstAmount,
    taxAmount,
    supplyType,
  };
}

export function summarizeTax(
  lines: TaxLineResult[],
  meta: { sellerStateCode: string; destinationStateCode: string },
): TaxOrderSummary {
  const supplyType =
    meta.sellerStateCode.toUpperCase() === meta.destinationStateCode.toUpperCase()
      ? "INTRA"
      : "INTER";

  return {
    policy: TAX_POLICY,
    sellerStateCode: meta.sellerStateCode,
    destinationStateCode: meta.destinationStateCode,
    supplyType,
    taxableTotal: roundMoney(lines.reduce((s, l) => s.plus(l.taxableValue), zeroMoney())),
    cgstTotal: roundMoney(lines.reduce((s, l) => s.plus(l.cgstAmount), zeroMoney())),
    sgstTotal: roundMoney(lines.reduce((s, l) => s.plus(l.sgstAmount), zeroMoney())),
    igstTotal: roundMoney(lines.reduce((s, l) => s.plus(l.igstAmount), zeroMoney())),
    taxTotal: roundMoney(lines.reduce((s, l) => s.plus(l.taxAmount), zeroMoney())),
    lines,
  };
}

export function taxSummaryToJson(summary: TaxOrderSummary): Prisma.InputJsonValue {
  return {
    policy: summary.policy,
    sellerStateCode: summary.sellerStateCode,
    destinationStateCode: summary.destinationStateCode,
    supplyType: summary.supplyType,
    taxableTotal: summary.taxableTotal.toFixed(2),
    cgstTotal: summary.cgstTotal.toFixed(2),
    sgstTotal: summary.sgstTotal.toFixed(2),
    igstTotal: summary.igstTotal.toFixed(2),
    taxTotal: summary.taxTotal.toFixed(2),
  };
}
