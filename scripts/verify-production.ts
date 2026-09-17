/**
 * Lightweight production preflight checks (no secrets printed).
 */
import "dotenv/config";

const required = ["DATABASE_URL", "AUTH_SECRET", "APP_URL"];
const missing = required.filter((k) => !process.env[k]?.trim());

console.log("[verify:production] Node", process.version);
console.log("[verify:production] NODE_ENV", process.env.NODE_ENV ?? "(unset)");

if (missing.length) {
  console.error("[verify:production] Missing required env:", missing.join(", "));
  process.exit(1);
}

const appUrl = process.env.APP_URL!;
if (!appUrl.startsWith("https://")) {
  console.error("[verify:production] APP_URL must be https:// in production");
  process.exit(1);
}
if (/localhost|127\.0\.0\.1/.test(appUrl)) {
  console.error("[verify:production] APP_URL must not be localhost");
  process.exit(1);
}

if ((process.env.AUTH_SECRET ?? "").length < 32) {
  console.error("[verify:production] AUTH_SECRET must be at least 32 characters");
  process.exit(1);
}

if (process.env.RAZORPAY_MODE === "live" && process.env.RAZORPAY_ENABLED !== "true") {
  console.warn("[verify:production] WARNING: live mode keys present while RAZORPAY_ENABLED is not true");
}

if (process.env.SHIPROCKET_ENABLED === "true") {
  console.warn("[verify:production] Shiprocket writes enabled — ensure provider verification completed");
}

console.log("[verify:production] Basic checks passed");
console.log("[verify:production] Flags:", {
  PERSONALIZED_CHECKOUT_ENABLED: process.env.PERSONALIZED_CHECKOUT_ENABLED ?? "default",
  RAZORPAY_ENABLED: process.env.RAZORPAY_ENABLED ?? "false",
  COD_ENABLED: process.env.COD_ENABLED ?? "default",
  SHIPROCKET_ENABLED: process.env.SHIPROCKET_ENABLED ?? "false",
  NOTIFICATION_PROVIDER: process.env.NOTIFICATION_PROVIDER ?? "log",
});
