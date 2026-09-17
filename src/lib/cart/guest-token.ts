import { createHash, randomBytes } from "node:crypto";

export function generateGuestCartToken(): string {
  return randomBytes(32).toString("base64url");
}

export function hashGuestCartToken(raw: string): string {
  return createHash("sha256").update(raw).digest("hex");
}
