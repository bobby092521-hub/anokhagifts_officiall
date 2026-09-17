/** Mask AWB for customer-facing UI (last 4 digits visible). */
export function maskAwb(awb: string | null | undefined): string | null {
  if (!awb?.trim()) return null;
  const s = awb.trim();
  if (s.length <= 4) return "****";
  return `${"*".repeat(Math.min(8, s.length - 4))}${s.slice(-4)}`;
}
