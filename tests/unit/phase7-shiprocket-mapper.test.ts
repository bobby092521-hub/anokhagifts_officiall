import { describe, expect, it } from "vitest";
import { mapProviderStatusToShipment, mapServiceability } from "@/lib/shipping/shiprocket/mapper";

describe("Phase 7 Shiprocket mapper", () => {
  it("maps delivered status", () => {
    expect(mapProviderStatusToShipment("Delivered")).toBe("DELIVERED");
  });

  it("maps out for delivery", () => {
    expect(mapProviderStatusToShipment("OFD")).toBe("OUT_FOR_DELIVERY");
  });

  it("maps serviceability couriers", () => {
    const result = mapServiceability({
      data: {
        available_courier_companies: [
          {
            courier_company_id: 1,
            courier_name: "Test Courier",
            rate: 80,
            cod: 1,
          },
        ],
      },
    });
    expect(result.serviceable).toBe(true);
    expect(result.couriers[0]?.courierId).toBe("1");
  });
});
