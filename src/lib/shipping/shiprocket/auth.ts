import type { ShippingAuthToken } from "@/lib/shipping/provider";
import { ShippingProviderError } from "@/lib/shipping/shiprocket/errors";
import type { ShiprocketLoginResponse } from "@/lib/shipping/shiprocket/types";

type TokenCache = {
  token: string;
  expiresAt: number;
};

let memoryCache: TokenCache | null = null;

export type ShiprocketCredentials = {
  email: string;
  password: string;
  baseUrl: string;
};

/** Cache JWT until near expiry (Shiprocket tokens typically ~10 days). */
export function getCachedToken(): ShippingAuthToken | null {
  if (!memoryCache) return null;
  if (Date.now() >= memoryCache.expiresAt - 60_000) {
    memoryCache = null;
    return null;
  }
  return {
    token: memoryCache.token,
    expiresAt: new Date(memoryCache.expiresAt),
  };
}

export function setCachedToken(token: string, ttlMs = 9 * 24 * 60 * 60 * 1000): void {
  memoryCache = { token, expiresAt: Date.now() + ttlMs };
}

export function clearCachedToken(): void {
  memoryCache = null;
}

export async function loginShiprocket(
  creds: ShiprocketCredentials,
  fetchImpl: typeof fetch = fetch,
): Promise<ShippingAuthToken> {
  const cached = getCachedToken();
  if (cached) return cached;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15_000);
  try {
    const res = await fetchImpl(`${creds.baseUrl}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: creds.email, password: creds.password }),
      signal: controller.signal,
    });
    if (!res.ok) {
      throw new ShippingProviderError("Shiprocket authentication failed", {
        code: "AUTH_FAILED",
        statusCode: res.status,
        retryable: res.status >= 500,
      });
    }
    const data = (await res.json()) as ShiprocketLoginResponse;
    if (!data.token || typeof data.token !== "string") {
      throw new ShippingProviderError("Shiprocket login missing token", {
        code: "AUTH_INVALID_RESPONSE",
      });
    }
    setCachedToken(data.token);
    return { token: data.token, expiresAt: new Date(Date.now() + 9 * 86400000) };
  } catch (err) {
    if (err instanceof ShippingProviderError) throw err;
    throw new ShippingProviderError(
      err instanceof Error ? err.message : "Shiprocket auth error",
      { code: "AUTH_ERROR", retryable: true },
    );
  } finally {
    clearTimeout(timer);
  }
}
