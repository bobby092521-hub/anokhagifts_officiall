/** Normalize Indian mobile numbers for lookup (digits only, last 10 if longer). */
export function normalizeMobile(input: string): string {
  const digits = input.replace(/\D/g, "");
  if (digits.length > 10) return digits.slice(-10);
  return digits;
}

export function normalizeEmail(input: string): string {
  return input.trim().toLowerCase();
}
