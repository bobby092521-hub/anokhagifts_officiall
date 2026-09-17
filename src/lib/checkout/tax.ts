import "server-only";

import { prisma } from "@/lib/db/prisma";
import { SETTING_SELLER_GST_STATE, SETTING_SHIPPING_TAXABLE } from "@/lib/checkout/config";
import { resolveIndianState } from "@/lib/checkout/india";
import {
  calculateLineTax,
  summarizeTax,
  taxSummaryToJson,
  type TaxLineResult,
  type TaxOrderSummary,
} from "@/lib/checkout/tax-math";

export {
  calculateLineTax,
  summarizeTax,
  taxSummaryToJson,
  type TaxLineResult,
  type TaxOrderSummary,
};

export class SellerGstStateMissingError extends Error {
  constructor() {
    super("Seller GST state is not configured. Checkout is blocked until seller.gst_state is set.");
    this.name = "SellerGstStateMissingError";
  }
}

export async function loadSellerGstStateCode(): Promise<string> {
  const setting = await prisma.siteSetting.findUnique({
    where: { key: SETTING_SELLER_GST_STATE },
  });
  const raw = setting?.value?.trim();
  if (!raw) throw new SellerGstStateMissingError();
  const resolved = resolveIndianState(raw);
  if (!resolved.ok) throw new SellerGstStateMissingError();
  return resolved.state.code;
}

export async function isShippingTaxable(): Promise<boolean> {
  const setting = await prisma.siteSetting.findUnique({
    where: { key: SETTING_SHIPPING_TAXABLE },
  });
  const raw = (setting?.value ?? "false").trim().toLowerCase();
  return raw === "true" || raw === "1" || raw === "yes";
}
