import "server-only";

import type { AuthTokenPurpose } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { generateRawToken, hashToken } from "@/lib/auth/crypto-utils";

export { generateRawToken, hashToken };

const EMAIL_VERIFY_TTL_MS = 1000 * 60 * 60 * 24; // 24h
const PASSWORD_RESET_TTL_MS = 1000 * 60 * 60; // 1h

export async function issueAuthToken(
  userId: string,
  purpose: AuthTokenPurpose,
): Promise<{ rawToken: string; expiresAt: Date }> {
  const rawToken = generateRawToken();
  const tokenHash = hashToken(rawToken);
  const ttl =
    purpose === "PASSWORD_RESET" ? PASSWORD_RESET_TTL_MS : EMAIL_VERIFY_TTL_MS;
  const expiresAt = new Date(Date.now() + ttl);

  await prisma.authToken.updateMany({
    where: { userId, purpose, usedAt: null },
    data: { usedAt: new Date() },
  });

  await prisma.authToken.create({
    data: { userId, purpose, tokenHash, expiresAt },
  });

  return { rawToken, expiresAt };
}

export async function consumeAuthToken(
  rawToken: string,
  purpose: AuthTokenPurpose,
): Promise<{ userId: string } | null> {
  const tokenHash = hashToken(rawToken);
  const record = await prisma.authToken.findUnique({ where: { tokenHash } });
  if (!record || record.purpose !== purpose) return null;
  if (record.usedAt) return null;
  if (record.expiresAt.getTime() < Date.now()) return null;

  await prisma.authToken.update({
    where: { id: record.id },
    data: { usedAt: new Date() },
  });

  return { userId: record.userId };
}

export function isProduction(): boolean {
  return process.env.NODE_ENV === "production";
}
