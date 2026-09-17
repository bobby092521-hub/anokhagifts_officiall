import { describe, expect, it } from "vitest";
import {
  assertProductionTransition,
  isProductionCompleteForShipping,
} from "@/lib/fulfilment/state-machine-rules";

describe("Phase 7 production transitions", () => {
  it("marks READY_TO_PACK as ship-ready", () => {
    expect(isProductionCompleteForShipping("READY_TO_PACK")).toBe(true);
  });

  it("blocks ship when still IN_PRODUCTION", () => {
    expect(isProductionCompleteForShipping("IN_PRODUCTION")).toBe(false);
  });

  it("asserts valid QC transition", () => {
    expect(() => assertProductionTransition("QUALITY_CHECK", "READY_TO_PACK")).not.toThrow();
  });

  it("throws on invalid transition", () => {
    expect(() => assertProductionTransition("COMPLETED", "PENDING")).toThrow();
  });
});
