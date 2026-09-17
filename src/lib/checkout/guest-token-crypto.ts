import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

export function generateGuestOrderAccessToken(): string {
  return randomBytes(32).toString("base64url");
}

export function hashGuestOrderAccessToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function guestOrderTokensMatch(rawToken: string, storedHash: string): boolean {
  const hash = hashGuestOrderAccessToken(rawToken);
  const a = Buffer.from(hash, "utf8");
  const b = Buffer.from(storedHash, "utf8");
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}
