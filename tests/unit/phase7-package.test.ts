import { describe, expect, it } from "vitest";
import { calculatePackage, DEFAULT_PACKAGING } from "@/lib/shipping/package";

describe("Phase 7 package calculation", () => {
  it("computes billable weight from lines and packaging", () => {
    const result = calculatePackage(
      [
        {
          quantity: 2,
          weightGrams: 300,
          lengthCm: 10,
          widthCm: 10,
          heightCm: 5,
        },
      ],
      DEFAULT_PACKAGING,
    );
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.billableWeightGrams).toBeGreaterThan(600);
      expect(result.weightKg).toBeGreaterThan(0);
    }
  });

  it("rejects empty lines", () => {
    const result = calculatePackage([]);
    expect(result.ok).toBe(false);
  });

  it("honours admin weight override", () => {
    const result = calculatePackage(
      [{ quantity: 1, weightGrams: 100, lengthCm: 5, widthCm: 5, heightCm: 5 }],
      DEFAULT_PACKAGING,
      { weightGrams: 5000 },
    );
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.billableWeightGrams).toBeGreaterThanOrEqual(5000);
    }
  });
});
