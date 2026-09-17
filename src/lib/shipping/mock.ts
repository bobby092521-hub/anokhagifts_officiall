import type {
  AssignAwbInput,
  AssignAwbResult,
  CancelShipmentResult,
  CreateShipmentInput,
  CreateShipmentResult,
  DocumentResult,
  SchedulePickupInput,
  SchedulePickupResult,
  ServiceabilityInput,
  ServiceabilityResult,
  ShippingAuthToken,
  ShippingProvider,
  TrackingResult,
} from "@/lib/shipping/provider";

/** In-memory mock for automated tests — never creates real shipments. */
export function createMockShippingProvider(
  opts?: {
    serviceable?: boolean;
    failCreate?: boolean;
    timeout?: boolean;
  },
): ShippingProvider {
  const created = new Map<string, CreateShipmentResult>();
  let awbSeq = 1000;

  return {
    name: "mock",

    async authenticate(): Promise<ShippingAuthToken> {
      return { token: "mock-token", expiresAt: new Date(Date.now() + 3600_000) };
    },

    async checkServiceability(input: ServiceabilityInput): Promise<ServiceabilityResult> {
      if (opts?.timeout) {
        throw new Error("Provider timeout");
      }
      const pinOk = /^\d{6}$/.test(input.deliveryPostcode);
      const serviceable = (opts?.serviceable ?? true) && pinOk;
      if (!serviceable) {
        return {
          serviceable: false,
          couriers: [],
          estimatedDeliveryMin: null,
          estimatedDeliveryMax: null,
          estimatedChargeInr: null,
          codAvailable: false,
          providerMessage: pinOk ? "Not serviceable" : "Invalid PIN",
        };
      }
      return {
        serviceable: true,
        couriers: [
          {
            courierId: "1",
            courierName: "Mock Express",
            rateInr: 49,
            etdDays: 3,
            etdText: "3 days",
            codAvailable: true,
          },
          {
            courierId: "2",
            courierName: "Mock Surface",
            rateInr: 35,
            etdDays: 5,
            etdText: "5 days",
            codAvailable: input.cod,
          },
        ],
        estimatedDeliveryMin: new Date(Date.now() + 3 * 86400000),
        estimatedDeliveryMax: new Date(Date.now() + 5 * 86400000),
        estimatedChargeInr: 35,
        codAvailable: true,
      };
    },

    async createShipment(input: CreateShipmentInput): Promise<CreateShipmentResult> {
      if (opts?.failCreate) {
        throw new Error("Mock create failed");
      }
      const existing = created.get(input.idempotencyKey);
      if (existing) return existing;
      const result: CreateShipmentResult = {
        providerOrderId: `mock-ord-${input.orderNumber}`,
        providerShipmentId: `mock-shp-${input.idempotencyKey.slice(0, 12)}`,
        status: "NEW",
      };
      created.set(input.idempotencyKey, result);
      return result;
    },

    async assignAwb(input: AssignAwbInput): Promise<AssignAwbResult> {
      awbSeq += 1;
      return {
        awbNumber: `MOCKAWB${awbSeq}`,
        courierId: input.courierId ?? "1",
        courierName: "Mock Express",
        alreadyAssigned: false,
      };
    },

    async generateLabel(providerShipmentId: string): Promise<DocumentResult> {
      return {
        url: `https://mock.shiprocket.local/label/${providerShipmentId}.pdf`,
        contentType: "application/pdf",
        storageHint: "mock",
      };
    },

    async generateManifest(providerShipmentIds: string[]): Promise<DocumentResult> {
      return {
        url: `https://mock.shiprocket.local/manifest/${providerShipmentIds.join("-")}.pdf`,
        contentType: "application/pdf",
        storageHint: "mock",
      };
    },

    async schedulePickup(input: SchedulePickupInput): Promise<SchedulePickupResult> {
      return {
        pickupReference: `mock-pickup-${input.providerShipmentId}`,
        scheduledAt: new Date(`${input.pickupDate}T10:00:00.000Z`),
      };
    },

    async getTracking(awb: string): Promise<TrackingResult> {
      return {
        awb,
        currentStatus: "IN TRANSIT",
        events: [
          {
            providerEventId: `${awb}|picked`,
            status: "PICKED UP",
            location: "Origin hub",
            description: "Shipment picked up",
            eventAt: new Date(Date.now() - 86400000),
          },
          {
            providerEventId: `${awb}|transit`,
            status: "IN TRANSIT",
            location: "Sort centre",
            description: "In transit",
            eventAt: new Date(),
          },
        ],
      };
    },

    async cancelShipment(): Promise<CancelShipmentResult> {
      return { cancelled: true, message: "Mock cancelled" };
    },
  };
}
