import "server-only";

import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { randomBytes } from "crypto";
import { prisma } from "@/lib/db/prisma";
import {
  SESSION_COOKIE,
  SESSION_MAX_AGE_SECONDS,
  type AuthSession,
  type SessionKind,
} from "@/lib/auth/types";

function getSecretKey() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error(
      "AUTH_SECRET is missing or too short. Add a long random AUTH_SECRET to .env",
    );
  }
  return new TextEncoder().encode(secret);
}

export function createSessionJti(): string {
  return randomBytes(24).toString("base64url");
}

export async function createSessionToken(session: AuthSession): Promise<string> {
  return new SignJWT({
    kind: session.kind,
    roles: session.roles,
    permissions: session.permissions,
    name: session.name,
    email: session.email ?? null,
    mobile: session.mobile ?? null,
    jti: session.sessionJti,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(session.userId)
    .setJti(session.sessionJti)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE_SECONDS}s`)
    .sign(getSecretKey());
}

export async function readSessionToken(
  token: string | undefined,
): Promise<AuthSession | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (!payload.sub || (payload.kind !== "admin" && payload.kind !== "customer")) {
      return null;
    }
    const jti =
      typeof payload.jti === "string"
        ? payload.jti
        : typeof payload.sessionJti === "string"
          ? payload.sessionJti
          : null;
    if (!jti) return null;

    return {
      userId: payload.sub,
      kind: payload.kind as SessionKind,
      roles: Array.isArray(payload.roles)
        ? payload.roles.filter((r): r is string => typeof r === "string")
        : [],
      permissions: Array.isArray(payload.permissions)
        ? payload.permissions.filter((p): p is string => typeof p === "string")
        : [],
      name: typeof payload.name === "string" ? payload.name : "User",
      email: typeof payload.email === "string" ? payload.email : null,
      mobile: typeof payload.mobile === "string" ? payload.mobile : null,
      sessionJti: jti,
    };
  } catch {
    return null;
  }
}

async function validateDbSession(session: AuthSession): Promise<AuthSession | null> {
  const row = await prisma.authSession.findUnique({
    where: { sessionJti: session.sessionJti },
    include: {
      user: {
        select: {
          id: true,
          status: true,
          deletedAt: true,
          firstName: true,
          lastName: true,
          email: true,
          mobile: true,
        },
      },
    },
  });

  if (!row || row.revokedAt) return null;
  if (row.expiresAt.getTime() < Date.now()) return null;
  if (!row.user || row.user.deletedAt || row.user.status !== "ACTIVE") return null;
  if (row.userId !== session.userId) return null;

  // Soft touch lastSeenAt occasionally (skip every call for perf — update if >5 min)
  if (Date.now() - row.lastSeenAt.getTime() > 5 * 60 * 1000) {
    await prisma.authSession
      .update({
        where: { id: row.id },
        data: { lastSeenAt: new Date() },
      })
      .catch(() => undefined);
  }

  return {
    ...session,
    name: `${row.user.firstName} ${row.user.lastName}`.trim(),
    email: row.user.email,
    mobile: row.user.mobile,
  };
}

export async function getSession(): Promise<AuthSession | null> {
  const jar = await cookies();
  const decoded = await readSessionToken(jar.get(SESSION_COOKIE)?.value);
  if (!decoded) return null;
  return validateDbSession(decoded);
}

export async function persistAndSetSession(
  session: Omit<AuthSession, "sessionJti"> & { sessionJti?: string },
  meta?: { ipAddress?: string | null; userAgent?: string | null },
): Promise<AuthSession> {
  const sessionJti = session.sessionJti ?? createSessionJti();
  const expiresAt = new Date(Date.now() + SESSION_MAX_AGE_SECONDS * 1000);

  await prisma.authSession.create({
    data: {
      userId: session.userId,
      sessionJti,
      expiresAt,
      ipAddress: meta?.ipAddress ?? null,
      userAgent: meta?.userAgent?.slice(0, 500) ?? null,
    },
  });

  const full: AuthSession = { ...session, sessionJti };
  const token = await createSessionToken(full);
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
  return full;
}

export async function setSessionCookie(session: AuthSession): Promise<void> {
  await persistAndSetSession(session);
}

export async function clearSessionCookie(): Promise<void> {
  const jar = await cookies();
  const current = await readSessionToken(jar.get(SESSION_COOKIE)?.value);
  if (current?.sessionJti) {
    await prisma.authSession
      .updateMany({
        where: { sessionJti: current.sessionJti, revokedAt: null },
        data: { revokedAt: new Date() },
      })
      .catch(() => undefined);
  }
  jar.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export async function revokeSessionJti(sessionJti: string): Promise<void> {
  await prisma.authSession.updateMany({
    where: { sessionJti, revokedAt: null },
    data: { revokedAt: new Date() },
  });
}

export async function revokeAllUserSessions(
  userId: string,
  exceptJti?: string,
): Promise<void> {
  await prisma.authSession.updateMany({
    where: {
      userId,
      revokedAt: null,
      ...(exceptJti ? { sessionJti: { not: exceptJti } } : {}),
    },
    data: { revokedAt: new Date() },
  });
}

export async function listActiveSessions(userId: string) {
  return prisma.authSession.findMany({
    where: {
      userId,
      revokedAt: null,
      expiresAt: { gt: new Date() },
    },
    orderBy: { lastSeenAt: "desc" },
    select: {
      id: true,
      sessionJti: true,
      ipAddress: true,
      userAgent: true,
      createdAt: true,
      lastSeenAt: true,
      expiresAt: true,
    },
  });
}
