import { createHash } from "node:crypto";

export type FingerprintInput = {
  productId: string;
  variantId: string;
  templateId: string | null;
  personalization: Record<string, unknown> | null;
  giftWrapping: boolean;
  giftMessage: string | null;
};

function normalizeText(value: string): string {
  return value.normalize("NFC").replace(/\r\n/g, "\n").trim().replace(/[ \t]+/g, " ");
}

function sortDeep(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortDeep);
  if (value && typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>)
      .filter(([, v]) => v !== undefined)
      .sort(([a], [b]) => a.localeCompare(b));
    const out: Record<string, unknown> = {};
    for (const [k, v] of entries) {
      out[k] = typeof v === "string" ? normalizeText(v) : sortDeep(v);
    }
    return out;
  }
  if (typeof value === "string") return normalizeText(value);
  return value;
}

/**
 * Deterministic SHA-256 fingerprint of purchasable configuration.
 * Never trust a browser-supplied fingerprint — always recompute server-side.
 */
export function computeCustomizationFingerprint(input: FingerprintInput): string {
  const canonical = {
    productId: input.productId,
    variantId: input.variantId,
    templateId: input.templateId,
    personalization: sortDeep(input.personalization ?? {}),
    giftWrapping: Boolean(input.giftWrapping),
    giftMessage: input.giftMessage ? normalizeText(input.giftMessage) : null,
  };
  const json = JSON.stringify(canonical);
  return createHash("sha256").update(json).digest("hex");
}

export function hashPersonalizationData(
  data: Record<string, unknown> | null | undefined,
): string {
  return createHash("sha256")
    .update(JSON.stringify(sortDeep(data ?? {})))
    .digest("hex");
}
