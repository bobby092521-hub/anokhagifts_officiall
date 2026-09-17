import "server-only";

import { createShiprocketClient } from "@/lib/shipping/shiprocket/client";
import { createMockShippingProvider } from "@/lib/shipping/mock";
import type { ShippingProvider } from "@/lib/shipping/provider";

export type ShiprocketEnv = {
  enabled: boolean;
  email: string;
  password: string;
  webhookSecret: string;
  pickupLocation: string;
  channelId: string;
  mode: "test" | "live";
  allowWrites: boolean;
};

export function getShiprocketEnv(
  source: NodeJS.ProcessEnv = process.env,
): ShiprocketEnv {
  const enabled = (source.SHIPROCKET_ENABLED ?? "false").toLowerCase() === "true";
  const mode = (source.SHIPROCKET_MODE?.trim().toLowerCase() || "test") as
    | "test"
    | "live";
  return {
    enabled,
    email: source.SHIPROCKET_EMAIL?.trim() ?? "",
    password: source.SHIPROCKET_PASSWORD?.trim() ?? "",
    webhookSecret: source.SHIPROCKET_WEBHOOK_SECRET?.trim() ?? "",
    pickupLocation: source.SHIPROCKET_PICKUP_LOCATION?.trim() ?? "",
    channelId: source.SHIPROCKET_CHANNEL_ID?.trim() ?? "",
    mode,
    allowWrites:
      enabled &&
      Boolean(source.SHIPROCKET_EMAIL?.trim()) &&
      Boolean(source.SHIPROCKET_PASSWORD?.trim()) &&
      !(mode === "live" && source.NODE_ENV === "development"),
  };
}

export function assertShiprocketConfigured(env: ShiprocketEnv): void {
  if (!env.enabled) return;
  if (!env.email || !env.password) {
    throw new Error("SHIPROCKET_ENABLED=true requires SHIPROCKET_EMAIL and SHIPROCKET_PASSWORD");
  }
  if (!env.pickupLocation) {
    throw new Error("SHIPROCKET_ENABLED=true requires SHIPROCKET_PICKUP_LOCATION");
  }
}

let overrideProvider: ShippingProvider | null = null;

/** Test helper — inject mock provider. */
export function setShippingProviderForTests(provider: ShippingProvider | null): void {
  overrideProvider = provider;
}

export function getShippingProvider(
  source: NodeJS.ProcessEnv = process.env,
): ShippingProvider {
  if (overrideProvider) return overrideProvider;
  const env = getShiprocketEnv(source);
  if (!env.enabled || !env.email || !env.password) {
    return createMockShippingProvider({ serviceable: true });
  }
  assertShiprocketConfigured(env);
  return createShiprocketClient({
    email: env.email,
    password: env.password,
    writesEnabled: env.allowWrites,
  });
}
