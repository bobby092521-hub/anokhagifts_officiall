import { normalizeEmail as authNormalizeEmail, normalizeMobile as authNormalizeMobile } from "@/lib/auth/normalize";

export type IndianState = {
  code: string;
  name: string;
};

/** Controlled Indian state/UT list (ISO 3166-2:IN codes without IN- prefix). */
export const INDIAN_STATES: readonly IndianState[] = [
  { code: "AN", name: "Andaman and Nicobar Islands" },
  { code: "AP", name: "Andhra Pradesh" },
  { code: "AR", name: "Arunachal Pradesh" },
  { code: "AS", name: "Assam" },
  { code: "BR", name: "Bihar" },
  { code: "CH", name: "Chandigarh" },
  { code: "CT", name: "Chhattisgarh" },
  { code: "DN", name: "Dadra and Nagar Haveli and Daman and Diu" },
  { code: "DL", name: "Delhi" },
  { code: "GA", name: "Goa" },
  { code: "GJ", name: "Gujarat" },
  { code: "HR", name: "Haryana" },
  { code: "HP", name: "Himachal Pradesh" },
  { code: "JK", name: "Jammu and Kashmir" },
  { code: "JH", name: "Jharkhand" },
  { code: "KA", name: "Karnataka" },
  { code: "KL", name: "Kerala" },
  { code: "LA", name: "Ladakh" },
  { code: "LD", name: "Lakshadweep" },
  { code: "MP", name: "Madhya Pradesh" },
  { code: "MH", name: "Maharashtra" },
  { code: "MN", name: "Manipur" },
  { code: "ML", name: "Meghalaya" },
  { code: "MZ", name: "Mizoram" },
  { code: "NL", name: "Nagaland" },
  { code: "OD", name: "Odisha" },
  { code: "PY", name: "Puducherry" },
  { code: "PB", name: "Punjab" },
  { code: "RJ", name: "Rajasthan" },
  { code: "SK", name: "Sikkim" },
  { code: "TN", name: "Tamil Nadu" },
  { code: "TS", name: "Telangana" },
  { code: "TR", name: "Tripura" },
  { code: "UP", name: "Uttar Pradesh" },
  { code: "UK", name: "Uttarakhand" },
  { code: "WB", name: "West Bengal" },
] as const;

const STATE_BY_CODE = new Map(INDIAN_STATES.map((s) => [s.code, s]));
const STATE_BY_NAME = new Map(
  INDIAN_STATES.map((s) => [s.name.toLowerCase(), s]),
);

/** Indian PIN: exactly 6 digits, first digit 1–9. */
export function validateIndianPin(pin: string): { ok: true; pin: string } | { ok: false; error: string } {
  const cleaned = pin.trim();
  if (!/^[1-9][0-9]{5}$/.test(cleaned)) {
    return { ok: false, error: "Enter a valid 6-digit Indian PIN code." };
  }
  return { ok: true, pin: cleaned };
}

export function resolveIndianState(
  input: string,
): { ok: true; state: IndianState } | { ok: false; error: string } {
  const raw = input.trim();
  if (!raw) return { ok: false, error: "State is required." };
  const byCode = STATE_BY_CODE.get(raw.toUpperCase());
  if (byCode) return { ok: true, state: byCode };
  const byName = STATE_BY_NAME.get(raw.toLowerCase());
  if (byName) return { ok: true, state: byName };
  return { ok: false, error: "Select a valid Indian state or union territory." };
}

export function normalizeMobile(input: string): string {
  return authNormalizeMobile(input);
}

export function normalizeEmail(input: string): string {
  return authNormalizeEmail(input);
}

export function validateIndianMobile(
  input: string,
): { ok: true; mobile: string } | { ok: false; error: string } {
  const mobile = normalizeMobile(input);
  if (!/^[6-9]\d{9}$/.test(mobile)) {
    return { ok: false, error: "Enter a valid 10-digit Indian mobile number." };
  }
  return { ok: true, mobile };
}

export function validateEmail(
  input: string,
): { ok: true; email: string } | { ok: false; error: string } {
  const email = normalizeEmail(input);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 255) {
    return { ok: false, error: "Enter a valid email address." };
  }
  return { ok: true, email };
}
