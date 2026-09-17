import { timingSafeEqual } from "crypto";

export function verifyShiprocketWebhookSecret(
  provided: string | null,
  expected: string,
): boolean {
  if (!expected || !provided) return false;
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}
