import "server-only";

import { cookies } from "next/headers";
import {
  GUEST_ORDER_ACCESS_COOKIE,
  GUEST_ORDER_ACCESS_MAX_AGE_SECONDS,
} from "@/lib/checkout/config";
import {
  generateGuestOrderAccessToken,
  hashGuestOrderAccessToken,
  guestOrderTokensMatch,
} from "@/lib/checkout/guest-token-crypto";

export {
  generateGuestOrderAccessToken,
  hashGuestOrderAccessToken,
  guestOrderTokensMatch,
};

export async function setGuestOrderAccessCookie(token: string): Promise<void> {
  const jar = await cookies();
  jar.set(GUEST_ORDER_ACCESS_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: GUEST_ORDER_ACCESS_MAX_AGE_SECONDS,
  });
}

export async function readGuestOrderAccessToken(): Promise<string | null> {
  const jar = await cookies();
  return jar.get(GUEST_ORDER_ACCESS_COOKIE)?.value ?? null;
}

export async function clearGuestOrderAccessCookie(): Promise<void> {
  const jar = await cookies();
  jar.delete(GUEST_ORDER_ACCESS_COOKIE);
}
