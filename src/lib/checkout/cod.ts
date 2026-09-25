import "server-only";

import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import {
  SETTING_COD_ALLOW_PERSONALIZED,
  SETTING_COD_ENABLED,
  SETTING_COD_MAX_ORDER_INR,
  SETTING_COD_MIN_ORDER_INR,
  SETTING_COD_PIN_DENY_LIST,
} from "@/lib/checkout/config";
import { validateIndianPin } from "@/lib/checkout/india";
import { toDecimal, roundMoney } from "@/lib/checkout/money";
import type { EligibleCart } from "@/lib/checkout/eligibility";
import { getProductionFlags } from "@/lib/env/flags";

function parsePinList(raw: string | null | undefined): Set<string> {
  if (!raw?.trim()) return new Set();
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed)) {
      return new Set(parsed.map((p) => String(p).trim()).filter(Boolean));
    }
  } catch {
    /* comma list */
  }
  return new Set(raw.split(/[,\s]+/).map((p) => p.trim()).filter(Boolean));
}

async function loadSetting(key: string): Promise<string | null> {
  const row = await prisma.siteSetting.findUnique({ where: { key } });
  return row?.value ?? null;
}

export async function evaluateCodEligibility(input: {
  pinCode: string;
  grandTotal: Prisma.Decimal | string | number;
  cart: EligibleCart;
}): Promise<{ eligible: boolean; reasons: string[] }> {
  const reasons: string[] = [];
  if (!getProductionFlags().codEnabled) {
    reasons.push("Cash on Delivery is currently disabled.");
    return { eligible: false, reasons };
  }

  const enabledRaw = (await loadSetting(SETTING_COD_ENABLED)) ?? "true";
  if (!["true", "1", "yes"].includes(enabledRaw.trim().toLowerCase())) {
    reasons.push("Cash on Delivery is currently disabled.");
  }

  const pin = validateIndianPin(input.pinCode);
  if (!pin.ok) {
    reasons.push(pin.error);
  } else {
    const deny = parsePinList(await loadSetting(SETTING_COD_PIN_DENY_LIST));
    if (deny.has(pin.pin)) {
      reasons.push("Cash on Delivery is not available for this PIN code.");
    }
  }

  const total = roundMoney(toDecimal(input.grandTotal));
  const minRaw = await loadSetting(SETTING_COD_MIN_ORDER_INR);
  const maxRaw = await loadSetting(SETTING_COD_MAX_ORDER_INR);
  if (minRaw) {
    const min = toDecimal(minRaw);
    if (total.lt(min)) reasons.push(`COD requires a minimum order of ₹${min.toFixed(2)}.`);
  }
  if (maxRaw) {
    const max = toDecimal(maxRaw);
    if (total.gt(max)) reasons.push(`COD is limited to orders up to ₹${max.toFixed(2)}.`);
  }

  const allowPersonalized =
    ((await loadSetting(SETTING_COD_ALLOW_PERSONALIZED)) ?? "true").trim().toLowerCase() !==
    "false";
  if (!allowPersonalized) {
    const hasPersonalized = input.cart.items.some(
      (i) => i.templateId || i.personalizationDataHash,
    );
    if (hasPersonalized) {
      reasons.push("Personalized items cannot be paid with Cash on Delivery.");
    }
  }

  for (const item of input.cart.items) {
    if (item.product.status !== "ACTIVE") {
      reasons.push("Cart contains inactive products.");
      break;
    }
  }

  return { eligible: reasons.length === 0, reasons };
}
