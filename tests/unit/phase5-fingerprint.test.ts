import { describe, expect, it } from "vitest";
import {
  computeCustomizationFingerprint,
  hashPersonalizationData,
} from "@/lib/cart/fingerprint";

describe("phase5 fingerprint", () => {
  const base = {
    productId: "p1",
    variantId: "v1",
    templateId: "t1",
    personalization: { name: "Anokha", photo: "upl_1" },
    giftWrapping: false,
    giftMessage: null as string | null,
  };

  it("is stable regardless of key order", () => {
    const a = computeCustomizationFingerprint({
      ...base,
      personalization: { photo: "upl_1", name: "Anokha" },
    });
    const b = computeCustomizationFingerprint({
      ...base,
      personalization: { name: "Anokha", photo: "upl_1" },
    });
    expect(a).toEqual(b);
  });

  it("changes when text changes", () => {
    const a = computeCustomizationFingerprint(base);
    const b = computeCustomizationFingerprint({
      ...base,
      personalization: { name: "Different", photo: "upl_1" },
    });
    expect(a).not.toEqual(b);
  });

  it("changes when gift wrap changes", () => {
    const a = computeCustomizationFingerprint(base);
    const b = computeCustomizationFingerprint({ ...base, giftWrapping: true });
    expect(a).not.toEqual(b);
  });

  it("normalizes whitespace in text", () => {
    const a = computeCustomizationFingerprint({
      ...base,
      personalization: { name: "  Anokha  Gift " },
    });
    const b = computeCustomizationFingerprint({
      ...base,
      personalization: { name: "Anokha Gift" },
    });
    expect(a).toEqual(b);
  });

  it("hashes personalization data deterministically", () => {
    expect(hashPersonalizationData({ b: 1, a: 2 })).toEqual(
      hashPersonalizationData({ a: 2, b: 1 }),
    );
  });
});
