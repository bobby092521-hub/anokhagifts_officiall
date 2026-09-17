import type {
  AssignAwbResult,
  CancelShipmentResult,
  CreateShipmentResult,
  CourierOption,
  DocumentResult,
  SchedulePickupResult,
  ServiceabilityResult,
  TrackingResult,
} from "@/lib/shipping/provider";
import type {
  ShiprocketAwbResponse,
  ShiprocketCreateOrderResponse,
  ShiprocketLabelResponse,
  ShiprocketManifestResponse,
  ShiprocketPickupResponse,
  ShiprocketServiceabilityResponse,
  ShiprocketTrackingResponse,
} from "@/lib/shipping/shiprocket/types";

export function mapServiceability(
  raw: ShiprocketServiceabilityResponse,
): ServiceabilityResult {
  const companies = raw.data?.available_courier_companies ?? [];
  const couriers: CourierOption[] = companies.map((c) => {
    const rate = c.rate != null ? Number(c.rate) : c.freight_charge != null ? Number(c.freight_charge) : null;
    return {
      courierId: String(c.courier_company_id ?? ""),
      courierName: String(c.courier_name ?? "Unknown"),
      rateInr: Number.isFinite(rate) ? rate : null,
      etdDays: typeof c.etd_hours === "number" ? Math.ceil(c.etd_hours / 24) : null,
      etdText: c.etd ? String(c.etd) : null,
      codAvailable: Boolean(c.cod),
    };
  }).filter((c) => c.courierId);

  const rates = couriers.map((c) => c.rateInr).filter((r): r is number => r != null);
  const now = Date.now();
  const minDays = Math.min(
    ...couriers.map((c) => c.etdDays).filter((d): d is number => d != null),
    7,
  );
  const maxDays = Math.max(
    ...couriers.map((c) => c.etdDays).filter((d): d is number => d != null),
    minDays,
  );

  return {
    serviceable: couriers.length > 0,
    couriers,
    estimatedDeliveryMin: couriers.length
      ? new Date(now + minDays * 86400000)
      : null,
    estimatedDeliveryMax: couriers.length
      ? new Date(now + maxDays * 86400000)
      : null,
    estimatedChargeInr: rates.length ? Math.min(...rates) : null,
    codAvailable: couriers.some((c) => c.codAvailable),
    providerMessage: raw.message ? String(raw.message).slice(0, 200) : undefined,
  };
}

export function mapCreateShipment(
  raw: ShiprocketCreateOrderResponse,
): CreateShipmentResult {
  const orderId = raw.order_id != null ? String(raw.order_id) : "";
  if (!orderId) {
    throw new Error("Shiprocket create order response missing order_id");
  }
  return {
    providerOrderId: orderId,
    providerShipmentId:
      raw.shipment_id != null ? String(raw.shipment_id) : null,
    status: String(raw.status ?? "CREATED"),
    rawSummary: `status=${raw.status ?? "unknown"}`,
  };
}

export function mapAwb(raw: ShiprocketAwbResponse): AssignAwbResult {
  const data = raw.response?.data;
  const awb = data?.awb_code ? String(data.awb_code) : "";
  const alreadyAssigned =
    !awb &&
    typeof raw.message === "string" &&
    /already\s+assign/i.test(raw.message);

  if (!awb && !alreadyAssigned) {
    throw new Error(
      raw.message
        ? String(raw.message).slice(0, 200)
        : "Shiprocket AWB assignment failed",
    );
  }

  return {
    awbNumber: awb || "ALREADY_ASSIGNED",
    courierId: data?.courier_company_id != null ? String(data.courier_company_id) : null,
    courierName: data?.courier_name ? String(data.courier_name) : null,
    alreadyAssigned: alreadyAssigned || raw.awb_assign_status === 1,
  };
}

export function mapLabel(raw: ShiprocketLabelResponse): DocumentResult {
  return {
    url: raw.label_url ? String(raw.label_url) : null,
    contentType: "application/pdf",
    storageHint: raw.label_url ? "provider_url" : undefined,
  };
}

export function mapManifest(raw: ShiprocketManifestResponse): DocumentResult {
  return {
    url: raw.manifest_url ? String(raw.manifest_url) : null,
    contentType: "application/pdf",
    storageHint: raw.manifest_url ? "provider_url" : undefined,
  };
}

export function mapPickup(raw: ShiprocketPickupResponse): SchedulePickupResult {
  const ref = raw.response?.pickup_token_number;
  return {
    pickupReference: ref != null ? String(ref) : `pickup-${Date.now()}`,
    scheduledAt: null,
  };
}

export function mapTracking(raw: ShiprocketTrackingResponse): TrackingResult {
  const track = raw.tracking_data;
  const awb = track?.shipment_track?.[0]?.awb_code
    ? String(track.shipment_track[0].awb_code)
    : null;
  const currentStatus = track?.shipment_track?.[0]?.current_status
    ? String(track.shipment_track[0].current_status)
    : null;
  const activities = track?.shipment_track_activities ?? [];
  const events = activities.map((a, idx) => {
    const stamp = a.date ? new Date(a.date) : new Date();
    const status = String(a.sr_status_label || a.status || a.activity || "UPDATE");
    const desc = a.activity ? String(a.activity).slice(0, 500) : null;
    const loc = a.location ? String(a.location).slice(0, 200) : null;
    const providerEventId = [
      awb ?? "na",
      stamp.toISOString(),
      status,
      loc ?? "",
      String(idx),
    ].join("|");
    return {
      providerEventId: providerEventId.slice(0, 160),
      status,
      location: loc,
      description: desc,
      eventAt: Number.isNaN(stamp.getTime()) ? new Date() : stamp,
    };
  });

  return { awb, currentStatus, events };
}

export function mapCancel(ok: boolean, message?: string): CancelShipmentResult {
  return { cancelled: ok, message };
}

/** Map Shiprocket activity labels to domain ShipmentStatus codes. */
export function mapProviderStatusToShipment(
  providerStatus: string,
): string {
  const s = providerStatus.toLowerCase();
  if (/cancel/.test(s)) return "CANCELLED";
  if (/rto.*deliver|returned to seller/.test(s)) return "RTO_DELIVERED";
  if (/rto.*transit|rto in/.test(s)) return "RTO_IN_TRANSIT";
  if (/rto/.test(s)) return "RTO_INITIATED";
  if (/deliver/.test(s) && !/fail|undeliver/.test(s)) return "DELIVERED";
  if (/out for delivery|ofd/.test(s)) return "OUT_FOR_DELIVERY";
  if (/in transit|transit|shipped/.test(s)) return "IN_TRANSIT";
  if (/picked|pickup done|manifested/.test(s)) return "PICKED_UP";
  if (/pickup/.test(s)) return "PICKUP_SCHEDULED";
  if (/awb|assigned/.test(s)) return "AWB_ASSIGNED";
  if (/fail|undeliver|exception/.test(s)) return "DELIVERY_FAILED";
  return "IN_TRANSIT";
}
