import "server-only";

import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import {
  DEFAULT_SHIPPING_FLAT_INR,
  SETTING_SHIPPING_FLAT_INR,
  SETTING_SHIPPING_FREE_THRESHOLD_INR,
  SETTING_SHIPPING_PIN_DENY_LIST,
  SETTING_COD_SURCHARGE_INR,
  DEFAULT_COD_SURCHARGE_INR,
} from "@/lib/checkout/config";
import { validateIndianPin } from "@/lib/checkout/india";
import { roundMoney, toDecimal, zeroMoney } from "@/lib/checkout/money";

export type ShippingRuleSnapshot = {
  flatCharge: string;
  freeThreshold: string | null;
  pinDenied: boolean;
  codSurcharge: string;
  appliedBase: string;
  appliedCodSurcharge: string;
  totalShipping: string;
  reason: string;
  /** Extra ₹50 paid online for Cash on Delivery. The prepaid order total is collected at delivery. */
  codAdvanceInr?: string;
  amountDueOnDelivery?: string;
};

export type ShippingQuote = {
  baseShipping: Prisma.Decimal;
  codSurcharge: Prisma.Decimal;
  totalShipping: Prisma.Decimal;
  pinDenied: boolean;
  snapshot: ShippingRuleSnapshot;
};

function parsePinList(raw: string | null | undefined): Set<string> {
  if (!raw?.trim()) return new Set();
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed)) {
      return new Set(parsed.map((p) => String(p).trim()).filter(Boolean));
    }
  } catch {
    // comma-separated fallback
  }
  return new Set(
    raw
      .split(/[,\s]+/)
      .map((p) => p.trim())
      .filter(Boolean),
  );
}

async function loadSetting(key: string): Promise<string | null> {
  const row = await prisma.siteSetting.findUnique({ where: { key } });
  return row?.value ?? null;
}

function parseMoney(raw: string | null | undefined, fallback: string): Prisma.Decimal {
  try {
    const value = toDecimal(raw?.trim() || fallback);
    if (value.isNeg()) return toDecimal(fallback);
    return roundMoney(value);
  } catch {
    return toDecimal(fallback);
  }
}

/**
 * Server-authoritative internal shipping rules (no Shiprocket).
 * Browser-supplied shipping amounts are ignored by callers.
 */
export async function quoteShipping(input: {
  pinCode: string;
  merchandiseSubtotalAfterDiscount: Prisma.Decimal | string | number;
  paymentMethod: "RAZORPAY" | "COD" | string;
}): Promise<ShippingQuote | { ok: false; error: string }> {
  const pinResult = validateIndianPin(input.pinCode);
  if (!pinResult.ok) return { ok: false, error: pinResult.error };

  const [flatRaw, thresholdRaw, denyRaw, codSurchargeRaw] = await Promise.all([
    loadSetting(SETTING_SHIPPING_FLAT_INR),
    loadSetting(SETTING_SHIPPING_FREE_THRESHOLD_INR),
    loadSetting(SETTING_SHIPPING_PIN_DENY_LIST),
    loadSetting(SETTING_COD_SURCHARGE_INR),
  ]);

  const denyList = parsePinList(denyRaw);
  if (denyList.has(pinResult.pin)) {
    return {
      ok: false,
      error: "Delivery is not available to this PIN code under current shipping rules.",
    };
  }

  const flat = parseMoney(flatRaw, DEFAULT_SHIPPING_FLAT_INR);
  const freeThreshold = thresholdRaw?.trim()
    ? parseMoney(thresholdRaw, thresholdRaw)
    : null;
  const subtotal = roundMoney(toDecimal(input.merchandiseSubtotalAfterDiscount));
  const qualifiesFree = freeThreshold != null && subtotal.gte(freeThreshold);
  const baseShipping = qualifiesFree ? zeroMoney() : flat;

  const isCod = input.paymentMethod === "COD";
  const configuredCodSurcharge = parseMoney(codSurchargeRaw, DEFAULT_COD_SURCHARGE_INR);
  const codSurcharge = isCod ? configuredCodSurcharge : zeroMoney();
  const totalShipping = roundMoney(baseShipping.plus(codSurcharge));

  const reason = qualifiesFree
    ? isCod
      ? "Free shipping threshold met; COD surcharge applied."
      : "Free shipping threshold met."
    : isCod
      ? "Flat shipping plus COD surcharge."
      : "Flat shipping charge.";

  const snapshot: ShippingRuleSnapshot = {
    flatCharge: flat.toFixed(2),
    freeThreshold: freeThreshold?.toFixed(2) ?? null,
    pinDenied: false,
    codSurcharge: configuredCodSurcharge.toFixed(2),
    appliedBase: baseShipping.toFixed(2),
    appliedCodSurcharge: codSurcharge.toFixed(2),
    totalShipping: totalShipping.toFixed(2),
    reason,
  };

  return {
    baseShipping,
    codSurcharge,
    totalShipping,
    pinDenied: false,
    snapshot,
  };
}
