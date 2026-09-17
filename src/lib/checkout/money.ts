import { createHash } from "node:crypto";
import { Prisma } from "@prisma/client";
import { roundMoney, serializeMoney } from "@/lib/cart/pricing";

export { roundMoney, serializeMoney };

export function toDecimal(value: Prisma.Decimal | string | number): Prisma.Decimal {
  return value instanceof Prisma.Decimal ? value : new Prisma.Decimal(value);
}

export function zeroMoney(): Prisma.Decimal {
  return new Prisma.Decimal(0);
}

/**
 * Convert INR Decimal amount to whole paise for Razorpay.
 * Rejects values that are not exact after 2-decimal rounding.
 */
export function amountToPaise(amount: Prisma.Decimal | string | number): number {
  const rounded = roundMoney(toDecimal(amount));
  if (rounded.isNeg()) {
    throw new Error("Amount cannot be negative.");
  }
  const paise = rounded.mul(100);
  if (!paise.isInteger()) {
    throw new Error("Amount cannot be converted to whole paise.");
  }
  const n = paise.toNumber();
  if (!Number.isSafeInteger(n)) {
    throw new Error("Amount exceeds safe integer paise range.");
  }
  return n;
}

export function paiseToAmount(paise: number): Prisma.Decimal {
  if (!Number.isInteger(paise) || paise < 0) {
    throw new Error("Paise must be a non-negative integer.");
  }
  return roundMoney(new Prisma.Decimal(paise).div(100));
}

/** Deterministic SHA-256 of a canonical pricing breakdown (server-side only). */
export function hashPricing(payload: unknown): string {
  return createHash("sha256").update(stableStringify(payload)).digest("hex");
}

function stableStringify(value: unknown): string {
  return JSON.stringify(sortDeep(value));
}

function sortDeep(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortDeep);
  if (value instanceof Prisma.Decimal) return value.toFixed(2);
  if (value && typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>)
      .filter(([, v]) => v !== undefined)
      .sort(([a], [b]) => a.localeCompare(b));
    const out: Record<string, unknown> = {};
    for (const [k, v] of entries) out[k] = sortDeep(v);
    return out;
  }
  return value;
}

export function moneyEquals(
  a: Prisma.Decimal | string | number,
  b: Prisma.Decimal | string | number,
): boolean {
  return roundMoney(toDecimal(a)).equals(roundMoney(toDecimal(b)));
}
