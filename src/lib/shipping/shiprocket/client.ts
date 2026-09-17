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
import {
  clearCachedToken,
  loginShiprocket,
  type ShiprocketCredentials,
} from "@/lib/shipping/shiprocket/auth";
import { ShippingProviderError } from "@/lib/shipping/shiprocket/errors";
import {
  mapAwb,
  mapCancel,
  mapCreateShipment,
  mapLabel,
  mapManifest,
  mapPickup,
  mapServiceability,
  mapTracking,
} from "@/lib/shipping/shiprocket/mapper";

const DEFAULT_BASE = "https://apiv2.shiprocket.in/v1/external";

export type ShiprocketClientOptions = {
  email: string;
  password: string;
  baseUrl?: string;
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
  /** When false, mutating APIs throw (safe default in development). */
  writesEnabled?: boolean;
};

async function requestJson<T>(
  opts: {
    creds: ShiprocketCredentials;
    path: string;
    method?: string;
    body?: unknown;
    timeoutMs: number;
    fetchImpl: typeof fetch;
    retrySafe?: boolean;
  },
): Promise<T> {
  const auth = await loginShiprocket(opts.creds, opts.fetchImpl);
  const doFetch = async (token: string) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), opts.timeoutMs);
    try {
      const res = await opts.fetchImpl(`${opts.creds.baseUrl}${opts.path}`, {
        method: opts.method ?? "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: opts.body != null ? JSON.stringify(opts.body) : undefined,
        signal: controller.signal,
      });
      return res;
    } finally {
      clearTimeout(timer);
    }
  };

  let res = await doFetch(auth.token);
  if (res.status === 401) {
    clearCachedToken();
    const refreshed = await loginShiprocket(opts.creds, opts.fetchImpl);
    res = await doFetch(refreshed.token);
  }

  if (!res.ok) {
    const retryable = res.status >= 500 || res.status === 429;
    if (opts.retrySafe && retryable) {
      await new Promise((r) => setTimeout(r, 400));
      res = await doFetch((await loginShiprocket(opts.creds, opts.fetchImpl)).token);
    }
  }

  if (!res.ok) {
    throw new ShippingProviderError(`Shiprocket HTTP ${res.status}`, {
      code: "HTTP_ERROR",
      statusCode: res.status,
      retryable: res.status >= 500 || res.status === 429,
    });
  }

  return (await res.json()) as T;
}

export function createShiprocketClient(
  options: ShiprocketClientOptions,
): ShippingProvider {
  const creds: ShiprocketCredentials = {
    email: options.email,
    password: options.password,
    baseUrl: (options.baseUrl ?? DEFAULT_BASE).replace(/\/$/, ""),
  };
  const timeoutMs = options.timeoutMs ?? 20_000;
  const fetchImpl = options.fetchImpl ?? fetch;
  const writesEnabled = options.writesEnabled ?? false;

  function assertWrites(): void {
    if (!writesEnabled) {
      throw new ShippingProviderError(
        "Shiprocket writes are disabled (SHIPROCKET_ENABLED=false or development safeguard).",
        { code: "WRITES_DISABLED" },
      );
    }
  }

  const provider: ShippingProvider = {
    name: "shiprocket",

    async authenticate(): Promise<ShippingAuthToken> {
      return loginShiprocket(creds, fetchImpl);
    },

    async checkServiceability(input: ServiceabilityInput): Promise<ServiceabilityResult> {
      const params = new URLSearchParams({
        pickup_postcode: input.pickupPostcode,
        delivery_postcode: input.deliveryPostcode,
        weight: String(input.weightKg),
        cod: input.cod ? "1" : "0",
      });
      if (input.lengthCm != null) params.set("length", String(input.lengthCm));
      if (input.breadthCm != null) params.set("breadth", String(input.breadthCm));
      if (input.heightCm != null) params.set("height", String(input.heightCm));
      if (input.orderValueInr != null) {
        params.set("declared_value", String(input.orderValueInr));
      }
      const raw = await requestJson({
        creds,
        path: `/courier/serviceability/?${params.toString()}`,
        timeoutMs,
        fetchImpl,
        retrySafe: true,
      });
      return mapServiceability(raw as never);
    },

    async createShipment(input: CreateShipmentInput): Promise<CreateShipmentResult> {
      assertWrites();
      const body = {
        order_id: input.orderNumber,
        order_date: input.orderDate,
        pickup_location: input.pickupLocation,
        channel_id: input.channelId,
        billing_customer_name: input.billingCustomerName,
        billing_last_name: input.billingLastName ?? "",
        billing_address: input.billingAddress,
        billing_address_2: input.billingAddress2 ?? "",
        billing_city: input.billingCity,
        billing_pincode: input.billingPincode,
        billing_state: input.billingState,
        billing_country: input.billingCountry ?? "India",
        billing_email: input.billingEmail ?? "",
        billing_phone: input.billingPhone,
        shipping_is_billing: input.shippingIsBilling ?? true,
        shipping_customer_name: input.shippingCustomerName,
        shipping_address: input.shippingAddress,
        shipping_address_2: input.shippingAddress2,
        shipping_city: input.shippingCity,
        shipping_pincode: input.shippingPincode,
        shipping_state: input.shippingState,
        shipping_country: input.shippingCountry ?? "India",
        shipping_email: input.shippingEmail,
        shipping_phone: input.shippingPhone,
        order_items: input.items.map((i) => ({
          name: i.name,
          sku: i.sku,
          units: i.units,
          selling_price: i.sellingPriceInr,
          hsn: i.hsn,
        })),
        payment_method: input.paymentMethod,
        sub_total: input.subTotalInr,
        length: input.lengthCm,
        breadth: input.breadthCm,
        height: input.heightCm,
        weight: input.weightKg,
      };
      const raw = await requestJson({
        creds,
        path: "/orders/create/adhoc",
        method: "POST",
        body,
        timeoutMs,
        fetchImpl,
        retrySafe: false,
      });
      return mapCreateShipment(raw as never);
    },

    async assignAwb(input: AssignAwbInput): Promise<AssignAwbResult> {
      assertWrites();
      const raw = await requestJson({
        creds,
        path: "/courier/assign/awb",
        method: "POST",
        body: {
          shipment_id: input.providerShipmentId,
          courier_id: input.courierId,
        },
        timeoutMs,
        fetchImpl,
        retrySafe: false,
      });
      return mapAwb(raw as never);
    },

    async generateLabel(providerShipmentId: string): Promise<DocumentResult> {
      assertWrites();
      const raw = await requestJson({
        creds,
        path: "/courier/generate/label",
        method: "POST",
        body: { shipment_id: [providerShipmentId] },
        timeoutMs,
        fetchImpl,
        retrySafe: true,
      });
      return mapLabel(raw as never);
    },

    async generateManifest(providerShipmentIds: string[]): Promise<DocumentResult> {
      assertWrites();
      const raw = await requestJson({
        creds,
        path: "/manifests/generate",
        method: "POST",
        body: { shipment_id: providerShipmentIds },
        timeoutMs,
        fetchImpl,
        retrySafe: true,
      });
      return mapManifest(raw as never);
    },

    async schedulePickup(input: SchedulePickupInput): Promise<SchedulePickupResult> {
      assertWrites();
      const raw = await requestJson({
        creds,
        path: "/courier/generate/pickup",
        method: "POST",
        body: {
          shipment_id: [input.providerShipmentId],
          pickup_date: [input.pickupDate],
        },
        timeoutMs,
        fetchImpl,
        retrySafe: false,
      });
      return mapPickup(raw as never);
    },

    async getTracking(awb: string): Promise<TrackingResult> {
      const raw = await requestJson({
        creds,
        path: `/courier/track/awb/${encodeURIComponent(awb)}`,
        timeoutMs,
        fetchImpl,
        retrySafe: true,
      });
      return mapTracking(raw as never);
    },

    async cancelShipment(providerShipmentId: string): Promise<CancelShipmentResult> {
      assertWrites();
      try {
        await requestJson({
          creds,
          path: "/orders/cancel/shipment/awbs",
          method: "POST",
          body: { awbs: [providerShipmentId] },
          timeoutMs,
          fetchImpl,
          retrySafe: false,
        });
        return mapCancel(true);
      } catch (err) {
        return mapCancel(
          false,
          err instanceof Error ? err.message.slice(0, 200) : "Cancel failed",
        );
      }
    },
  };

  return provider;
}
