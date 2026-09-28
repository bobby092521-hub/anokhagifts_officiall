import "server-only";

import { Prisma } from "@prisma/client";
import { cookies } from "next/headers";
import { prisma } from "@/lib/db/prisma";
import { getSession } from "@/lib/auth/session";
import { isCustomerSession } from "@/lib/auth/rbac";
import {
  CART_CURRENCY,
  CUSTOMER_CART_MAX_AGE_DAYS,
  GUEST_CART_COOKIE,
  GUEST_CART_MAX_AGE_DAYS,
  GUEST_CART_MAX_AGE_SECONDS,
} from "@/lib/cart/config";
import { generateGuestCartToken, hashGuestCartToken } from "@/lib/cart/guest-token";

export type CartIdentity =
  | { kind: "customer"; userId: string }
  | { kind: "guest"; tokenHash: string; rawToken: string };

export type CartContext = {
  identity: CartIdentity;
  cartId: string;
};

type Db = Prisma.TransactionClient | typeof prisma;

function expiryFor(kind: "customer" | "guest"): Date {
  const days = kind === "customer" ? CUSTOMER_CART_MAX_AGE_DAYS : GUEST_CART_MAX_AGE_DAYS;
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000);
}

async function readGuestRawToken(): Promise<string | null> {
  const jar = await cookies();
  const value = jar.get(GUEST_CART_COOKIE)?.value;
  return value && value.length >= 32 ? value : null;
}

async function setGuestCookie(rawToken: string): Promise<void> {
  const jar = await cookies();
  jar.set(GUEST_CART_COOKIE, rawToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: GUEST_CART_MAX_AGE_SECONDS,
  });
}

export async function clearGuestCartCookie(): Promise<void> {
  const jar = await cookies();
  jar.set(GUEST_CART_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export async function resolveCartIdentity(): Promise<CartIdentity> {
  const session = await getSession();
  if (isCustomerSession(session)) {
    return { kind: "customer", userId: session!.userId };
  }

  let raw = await readGuestRawToken();
  if (!raw) {
    raw = generateGuestCartToken();
    try {
      // Cookie writes are only allowed in Server Actions / Route Handlers.
      // Page/RSC renders must not crash when a guest cookie is missing.
      await setGuestCookie(raw);
    } catch {
      /* ignore — next cart mutation will persist the cookie */
    }
  }
  return { kind: "guest", tokenHash: hashGuestCartToken(raw), rawToken: raw };
}

async function findActiveCart(db: Db, identity: CartIdentity) {
  const now = new Date();
  if (identity.kind === "customer") {
    return db.cart.findFirst({
      where: {
        userId: identity.userId,
        status: "ACTIVE",
        currency: CART_CURRENCY,
        OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
      },
      orderBy: { updatedAt: "desc" },
    });
  }
  return db.cart.findFirst({
    where: {
      sessionToken: identity.tokenHash,
      status: "ACTIVE",
      currency: CART_CURRENCY,
      OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
    },
    orderBy: { updatedAt: "desc" },
  });
}

function cartCreateData(identity: CartIdentity) {
  return {
    userId: identity.kind === "customer" ? identity.userId : null,
    sessionToken: identity.kind === "guest" ? identity.tokenHash : null,
    status: "ACTIVE" as const,
    currency: CART_CURRENCY,
    expiresAt: expiryFor(identity.kind),
    lastActivityAt: new Date(),
  };
}

async function reuseGuestCart(tokenHash: string) {
  const held = await prisma.cart.findFirst({
    where: { sessionToken: tokenHash },
    orderBy: { updatedAt: "desc" },
  });
  if (!held) return null;
  if (held.status === "CONVERTED") {
    await prisma.cart.update({
      where: { id: held.id },
      data: { sessionToken: null },
    });
    return null;
  }
  await prisma.cart.update({
    where: { id: held.id },
    data: {
      status: "ACTIVE",
      lastActivityAt: new Date(),
      expiresAt: expiryFor("guest"),
    },
  });
  return held.id;
}

/** Resolve or create the active cart for the current guest/customer. */
export async function getOrCreateActiveCart(): Promise<CartContext> {
  const identity = await resolveCartIdentity();

  if (identity.kind === "guest") {
    const reusedId = await reuseGuestCart(identity.tokenHash);
    if (reusedId) return { identity, cartId: reusedId };
  } else {
    const existing = await findActiveCart(prisma, identity);
    if (existing) {
      await prisma.cart.update({
        where: { id: existing.id },
        data: {
          lastActivityAt: new Date(),
          expiresAt: expiryFor(identity.kind),
        },
      });
      return { identity, cartId: existing.id };
    }
  }

  try {
    const created = await prisma.cart.create({ data: cartCreateData(identity) });
    return { identity, cartId: created.id };
  } catch (error) {
    if (
      identity.kind === "guest" &&
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      const reusedId = await reuseGuestCart(identity.tokenHash);
      if (reusedId) return { identity, cartId: reusedId };
      const created = await prisma.cart.create({ data: cartCreateData(identity) });
      return { identity, cartId: created.id };
    }
    throw error;
  }
}

export async function assertCartOwned(
  cartId: string,
  identity: CartIdentity,
): Promise<boolean> {
  const cart = await prisma.cart.findFirst({
    where:
      identity.kind === "customer"
        ? { id: cartId, userId: identity.userId, status: "ACTIVE" }
        : { id: cartId, sessionToken: identity.tokenHash, status: "ACTIVE" },
  });
  return Boolean(cart);
}

export async function touchCart(cartId: string, identity: CartIdentity): Promise<void> {
  await prisma.cart.updateMany({
    where:
      identity.kind === "customer"
        ? { id: cartId, userId: identity.userId }
        : { id: cartId, sessionToken: identity.tokenHash },
    data: {
      lastActivityAt: new Date(),
      expiresAt: expiryFor(identity.kind),
    },
  });
}

export async function getGuestTokenHashFromCookie(): Promise<string | null> {
  const raw = await readGuestRawToken();
  return raw ? hashGuestCartToken(raw) : null;
}

export { findActiveCart };
