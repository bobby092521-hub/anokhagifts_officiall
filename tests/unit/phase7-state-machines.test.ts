import { describe, expect, it } from "vitest";
import {
  canTransitionCancellation,
  canTransitionNotification,
  canTransitionProduction,
  canTransitionRefund,
  canTransitionShipment,
  wouldRegressShipment,
} from "@/lib/fulfilment/state-machine-rules";

describe("Phase 7 state machines", () => {
  it("allows production PENDING → IN_PRODUCTION", () => {
    expect(canTransitionProduction("PENDING", "IN_PRODUCTION")).toBe(true);
  });

  it("blocks production COMPLETED → PENDING", () => {
    expect(canTransitionProduction("COMPLETED", "PENDING")).toBe(false);
  });

  it("allows shipment CREATED → AWB_ASSIGNED", () => {
    expect(canTransitionShipment("CREATED", "AWB_ASSIGNED")).toBe(true);
  });

  it("blocks shipment status regression IN_TRANSIT → CREATED", () => {
    expect(wouldRegressShipment("IN_TRANSIT", "CREATED")).toBe(true);
  });

  it("allows refund REQUESTED → PENDING", () => {
    expect(canTransitionRefund("REQUESTED", "PENDING")).toBe(true);
  });

  it("allows cancellation REQUESTED → APPROVED", () => {
    expect(canTransitionCancellation("REQUESTED", "APPROVED")).toBe(true);
  });

  it("allows notification FAILED → PENDING retry", () => {
    expect(canTransitionNotification("FAILED", "PENDING")).toBe(true);
  });
});
