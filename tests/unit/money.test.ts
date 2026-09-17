import { describe, expect, it } from "vitest";
import { decimalToString } from "@/lib/money";

describe("decimal serialization", () => {
  it("formats decimal-like values to two places", () => {
    expect(decimalToString({ toFixed: (d: number) => Number(799).toFixed(d) })).toBe(
      "799.00",
    );
    expect(decimalToString("1299.5")).toBe("1299.5");
    expect(decimalToString(null)).toBeNull();
  });
});
