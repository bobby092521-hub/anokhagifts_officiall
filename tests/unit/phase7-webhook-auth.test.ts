import { describe, expect, it } from "vitest";
import { verifyShiprocketWebhookSecret } from "@/lib/shipping/webhook-secret";

describe("Phase 7 Shiprocket webhook auth", () => {
  it("accepts matching x-api-key", () => {
    expect(verifyShiprocketWebhookSecret("secret-token", "secret-token")).toBe(true);
  });

  it("rejects mismatch", () => {
    expect(verifyShiprocketWebhookSecret("wrong", "secret-token")).toBe(false);
  });

  it("rejects missing header", () => {
    expect(verifyShiprocketWebhookSecret(null, "secret-token")).toBe(false);
  });
});
