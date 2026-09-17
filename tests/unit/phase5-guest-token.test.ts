import { describe, expect, it } from "vitest";
import { generateGuestCartToken, hashGuestCartToken } from "@/lib/cart/guest-token";

describe("phase5 guest token", () => {
  it("generates high-entropy tokens and hashes them", () => {
    const raw = generateGuestCartToken();
    expect(raw.length).toBeGreaterThanOrEqual(32);
    const hash = hashGuestCartToken(raw);
    expect(hash).toHaveLength(64);
    expect(hash).not.toEqual(raw);
  });
});
