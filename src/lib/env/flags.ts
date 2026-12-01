/**
 * Production-safe feature flags (server-enforced).
 * Defaults keep commerce providers off until verified.
 */
export type ProductionFlags = {
  publicStorefrontEnabled: boolean;
  customerRegistrationEnabled: boolean;
  personalizedCheckoutEnabled: boolean;
  razorpayEnabled: boolean;
  codEnabled: boolean;
  shiprocketEnabled: boolean;
  transactionalEmailEnabled: boolean;
};

function flag(source: NodeJS.ProcessEnv, key: string, defaultValue: boolean): boolean {
  const raw = source[key]?.trim().toLowerCase();
  if (raw == null || raw === "") return defaultValue;
  return raw === "1" || raw === "true" || raw === "yes" || raw === "on";
}

export function getProductionFlags(
  source: NodeJS.ProcessEnv = process.env,
): ProductionFlags {
  const isProd = (source.NODE_ENV ?? "development") === "production";
  return {
    publicStorefrontEnabled: flag(source, "PUBLIC_STOREFRONT_ENABLED", true),
    customerRegistrationEnabled: flag(source, "CUSTOMER_REGISTRATION_ENABLED", true),
    // Safe default: personalization off in production until object storage is ready
    personalizedCheckoutEnabled: flag(
      source,
      "PERSONALIZED_CHECKOUT_ENABLED",
      !isProd,
    ),
    razorpayEnabled: flag(source, "RAZORPAY_ENABLED", false),
    codEnabled: flag(source, "COD_ENABLED", !isProd),
    shiprocketEnabled: flag(source, "SHIPROCKET_ENABLED", false),
    transactionalEmailEnabled: flag(source, "TRANSACTIONAL_EMAIL_ENABLED", false),
  };
}

export function getAppUrl(source: NodeJS.ProcessEnv = process.env): string {
  const url =
    source.APP_URL?.trim() ||
    source.NEXT_PUBLIC_APP_URL?.trim() ||
    "https://anokhagifts.netlify.app";
  return url.replace(/\/$/, "");
}
