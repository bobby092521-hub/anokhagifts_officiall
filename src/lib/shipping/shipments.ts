import "server-only";

import { createHash, randomBytes } from "crypto";
import { verifyShiprocketWebhookSecret } from "@/lib/shipping/webhook-secret";
import type { Prisma, ShipmentStatus } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { auditCheckoutEvent } from "@/lib/checkout/audit";
import { transitionOrderStatus } from "@/lib/checkout/state-machines";
import {
  assertShipmentTransition,
  wouldRegressShipment,
} from "@/lib/fulfilment/state-machine-rules";
import { enqueueNotification } from "@/lib/notifications/outbox";
import { assertOrderReadyForShipment } from "@/lib/production/jobs";
import { getShiprocketEnv, getShippingProvider } from "@/lib/shipping/config";
import { calculateOrderPackage } from "@/lib/shipping/serviceability";
import { mapProviderStatusToShipment } from "@/lib/shipping/shiprocket/mapper";
import type { CreateShipmentInput } from "@/lib/shipping/provider";

function publicId(): string {
  return `shp_${randomBytes(10).toString("hex")}`;
}

function fingerprint(payload: unknown): string {
  return createHash("sha256").update(JSON.stringify(payload)).digest("hex").slice(0, 64);
}

export async function evaluateShipmentEligibility(orderId: string): Promise<{
  eligible: boolean;
  reasons: string[];
}> {
  const reasons: string[] = [];
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      items: true,
      payments: { orderBy: { createdAt: "desc" }, take: 1 },
      shipments: true,
      cancellations: { where: { status: { in: ["REQUESTED", "APPROVED", "IN_PROGRESS", "COMPLETED"] } } },
    },
  });
  if (!order) return { eligible: false, reasons: ["Order not found"] };

  const okStatus = ["PAID", "CONFIRMED", "IN_PRODUCTION", "QUALITY_CHECK", "PACKED"].includes(
    order.status,
  );
  if (!okStatus) reasons.push(`Order status ${order.status} not eligible`);

  const payment = order.payments[0];
  const paidOk =
    payment?.status === "CAPTURED" ||
    (payment?.method === "COD" && ["PENDING", "CREATED", "AUTHORIZED"].includes(payment.status));
  if (!paidOk) reasons.push("Payment not successful / COD not valid");

  if (order.cancellations.some((c) => c.status !== "REJECTED")) {
    reasons.push("Active cancellation exists");
  }

  const ship = order.shippingAddressSnapshot as Record<string, unknown> | null;
  if (!ship?.postalCode && !ship?.pincode) reasons.push("Missing shipping address snapshot");

  try {
    await assertOrderReadyForShipment(orderId);
  } catch (e) {
    reasons.push(e instanceof Error ? e.message : "Production incomplete");
  }

  const pkg = await calculateOrderPackage(orderId);
  if (!pkg.ok) reasons.push(...pkg.errors);

  const active = order.shipments.find(
    (s) => s.status !== "CANCELLED" && s.status !== "FAILED",
  );
  if (active?.providerShipmentId) {
    reasons.push("Shipment already exists for this order");
  }

  return { eligible: reasons.length === 0, reasons };
}

export async function createShipmentForOrder(input: {
  orderId: string;
  actorId: string;
  courierId?: string;
  reason?: string;
  adminPackageOverride?: {
    weightGrams?: number;
    lengthCm?: number;
    widthCm?: number;
    heightCm?: number;
  };
}): Promise<{ shipmentId: string; publicId: string }> {
  const eligibility = await evaluateShipmentEligibility(input.orderId);
  if (!eligibility.eligible) {
    throw new Error(eligibility.reasons.join("; "));
  }

  const order = await prisma.order.findUniqueOrThrow({
    where: { id: input.orderId },
    include: { items: true, payments: { orderBy: { createdAt: "desc" }, take: 1 } },
  });

  const idempotencyKey = `ship:${order.id}:v1`;
  const existing = await prisma.shipment.findUnique({ where: { idempotencyKey } });
  if (existing && existing.status !== "CANCELLED" && existing.status !== "FAILED") {
    return { shipmentId: existing.id, publicId: existing.publicId };
  }

  const pkg = await calculateOrderPackage(order.id, input.adminPackageOverride);
  if (!pkg.ok) throw new Error(pkg.errors.join("; "));

  const shipping = order.shippingAddressSnapshot as Record<string, unknown>;
  const billing = (order.billingAddressSnapshot ?? shipping) as Record<string, unknown>;
  const env = getShiprocketEnv();
  const payment = order.payments[0];
  const isCod = payment?.method === "COD";

  const requestBody: CreateShipmentInput = {
    idempotencyKey,
    orderNumber: order.orderNumber,
    orderDate: (order.placedAt ?? order.createdAt).toISOString().slice(0, 10),
    paymentMethod: isCod ? "COD" : "Prepaid",
    subTotalInr: Number(order.subtotal),
    shippingChargesInr: Number(order.shippingAmount),
    weightKg: pkg.weightKg,
    lengthCm: pkg.lengthCm,
    breadthCm: pkg.widthCm,
    heightCm: pkg.heightCm,
    pickupLocation: env.pickupLocation || "Primary",
    channelId: env.channelId || undefined,
    billingCustomerName: String(billing.fullName ?? billing.name ?? "Customer"),
    billingAddress: String(billing.line1 ?? billing.address ?? ""),
    billingAddress2: billing.line2 ? String(billing.line2) : undefined,
    billingCity: String(billing.city ?? ""),
    billingPincode: String(billing.postalCode ?? billing.pincode ?? ""),
    billingState: String(billing.state ?? ""),
    billingEmail: billing.email ? String(billing.email) : undefined,
    billingPhone: String(billing.phone ?? billing.mobile ?? "9999999999"),
    shippingIsBilling: false,
    shippingCustomerName: String(shipping.fullName ?? shipping.name ?? "Customer"),
    shippingAddress: String(shipping.line1 ?? shipping.address ?? ""),
    shippingAddress2: shipping.line2 ? String(shipping.line2) : undefined,
    shippingCity: String(shipping.city ?? ""),
    shippingPincode: String(shipping.postalCode ?? shipping.pincode ?? ""),
    shippingState: String(shipping.state ?? ""),
    shippingPhone: String(shipping.phone ?? shipping.mobile ?? "9999999999"),
    items: order.items.map((i) => ({
      name: i.productName,
      sku: i.sku,
      units: i.quantity,
      sellingPriceInr: Number(i.unitPrice),
      hsn: i.hsnCodeSnapshot ?? undefined,
    })),
  };

  const reqFp = fingerprint(requestBody);

  let shipment = existing;
  if (!shipment) {
    shipment = await prisma.shipment.create({
      data: {
        publicId: publicId(),
        orderId: order.id,
        idempotencyKey,
        requestFingerprint: reqFp,
        status: "READY_TO_SHIP",
        weightGrams: pkg.actualWeightGrams,
        lengthCm: pkg.lengthCm,
        widthCm: pkg.widthCm,
        heightCm: pkg.heightCm,
        volumetricWeightGrams: pkg.volumetricWeightGrams,
        packageSnapshot: pkg.snapshot as Prisma.InputJsonValue,
        courierId: input.courierId ?? null,
      },
    });
  }

  const provider = getShippingProvider();
  try {
    const created = await provider.createShipment(requestBody);
    shipment = await prisma.shipment.update({
      where: { id: shipment.id },
      data: {
        providerOrderId: created.providerOrderId,
        providerShipmentId: created.providerShipmentId,
        status: "CREATED",
        lastErrorSummary: null,
      },
    });

    await auditCheckoutEvent({
      actorId: input.actorId,
      entityType: "Shipment",
      entityId: shipment.id,
      event: "shipment_created",
      metadata: {
        providerOrderId: created.providerOrderId,
        reason: input.reason?.slice(0, 200) ?? null,
      },
    });

    return { shipmentId: shipment.id, publicId: shipment.publicId };
  } catch (err) {
    await prisma.shipment.update({
      where: { id: shipment.id },
      data: {
        status: "EXCEPTION",
        lastErrorSummary: (err instanceof Error ? err.message : "create failed").slice(0, 500),
      },
    });
    throw err;
  }
}

export async function assignAwb(input: {
  shipmentId: string;
  actorId: string;
  courierId?: string;
  reason?: string;
}): Promise<{ awbNumber: string }> {
  const shipment = await prisma.shipment.findUniqueOrThrow({
    where: { id: input.shipmentId },
  });
  if (!shipment.providerShipmentId) {
    throw new Error("Provider shipment ID required before AWB assignment");
  }
  if (shipment.awbNumber) {
    return { awbNumber: shipment.awbNumber };
  }

  const provider = getShippingProvider();
  const result = await provider.assignAwb({
    providerShipmentId: shipment.providerShipmentId,
    courierId: input.courierId ?? shipment.courierId ?? undefined,
  });

  if (result.awbNumber === "ALREADY_ASSIGNED" && result.alreadyAssigned) {
    // Reconcile via tracking if needed — leave as CREATED
    return { awbNumber: shipment.awbNumber ?? "PENDING" };
  }

  const updated = await prisma.shipment.update({
    where: { id: shipment.id },
    data: {
      awbNumber: result.awbNumber,
      courierId: result.courierId ?? shipment.courierId,
      courierName: result.courierName ?? shipment.courierName,
      status: "AWB_ASSIGNED",
    },
  });

  await auditCheckoutEvent({
    actorId: input.actorId,
    entityType: "Shipment",
    entityId: shipment.id,
    event: "awb_assigned",
    metadata: { awbMasked: `${result.awbNumber.slice(0, 4)}***`, reason: input.reason ?? null },
  });

  return { awbNumber: updated.awbNumber! };
}

export async function generateLabel(input: {
  shipmentId: string;
  actorId: string;
}): Promise<{ url: string | null; storageKey: string | null }> {
  const shipment = await prisma.shipment.findUniqueOrThrow({
    where: { id: input.shipmentId },
  });
  if (!shipment.providerShipmentId) throw new Error("Missing provider shipment");
  if (shipment.labelStorageKey || shipment.labelUrl) {
    return { url: shipment.labelUrl, storageKey: shipment.labelStorageKey };
  }

  const provider = getShippingProvider();
  const doc = await provider.generateLabel(shipment.providerShipmentId);
  const storageKey = doc.url
    ? `shiprocket:label:${shipment.providerShipmentId}`
    : null;

  await prisma.shipment.update({
    where: { id: shipment.id },
    data: {
      labelUrl: doc.url,
      labelStorageKey: storageKey,
      status:
        shipment.status === "AWB_ASSIGNED" || shipment.status === "CREATED"
          ? "LABEL_CREATED"
          : shipment.status,
    },
  });

  await auditCheckoutEvent({
    actorId: input.actorId,
    entityType: "Shipment",
    entityId: shipment.id,
    event: "label_generated",
  });

  return { url: doc.url, storageKey };
}

export async function generateManifest(input: {
  shipmentId: string;
  actorId: string;
}): Promise<{ url: string | null }> {
  const shipment = await prisma.shipment.findUniqueOrThrow({
    where: { id: input.shipmentId },
  });
  if (!shipment.providerShipmentId) throw new Error("Missing provider shipment");
  const provider = getShippingProvider();
  const doc = await provider.generateManifest([shipment.providerShipmentId]);
  await prisma.shipment.update({
    where: { id: shipment.id },
    data: {
      manifestUrl: doc.url,
      manifestStorageKey: doc.url
        ? `shiprocket:manifest:${shipment.providerShipmentId}`
        : null,
    },
  });
  await auditCheckoutEvent({
    actorId: input.actorId,
    entityType: "Shipment",
    entityId: shipment.id,
    event: "manifest_generated",
  });
  return { url: doc.url };
}

export async function schedulePickup(input: {
  shipmentId: string;
  actorId: string;
  pickupDate: string;
}): Promise<{ pickupReference: string }> {
  const shipment = await prisma.shipment.findUniqueOrThrow({
    where: { id: input.shipmentId },
  });
  if (!shipment.providerShipmentId || !shipment.awbNumber) {
    throw new Error("AWB required before pickup scheduling");
  }
  if (shipment.pickupReference) {
    return { pickupReference: shipment.pickupReference };
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.pickupDate)) {
    throw new Error("pickupDate must be YYYY-MM-DD");
  }

  const provider = getShippingProvider();
  const result = await provider.schedulePickup({
    providerShipmentId: shipment.providerShipmentId,
    pickupDate: input.pickupDate,
  });

  await prisma.shipment.update({
    where: { id: shipment.id },
    data: {
      pickupReference: result.pickupReference,
      pickupScheduledAt: result.scheduledAt ?? new Date(`${input.pickupDate}T00:00:00.000Z`),
      status: "PICKUP_SCHEDULED",
    },
  });

  await auditCheckoutEvent({
    actorId: input.actorId,
    entityType: "Shipment",
    entityId: shipment.id,
    event: "pickup_scheduled",
    metadata: { pickupDate: input.pickupDate },
  });

  return { pickupReference: result.pickupReference };
}

export async function cancelShipmentById(input: {
  shipmentId: string;
  actorId: string;
  reason: string;
}): Promise<void> {
  const shipment = await prisma.shipment.findUniqueOrThrow({
    where: { id: input.shipmentId },
  });
  if (shipment.status === "CANCELLED") return;

  if (shipment.providerShipmentId) {
    const provider = getShippingProvider();
    await provider.cancelShipment(shipment.providerShipmentId);
  }

  await transitionShipmentStatus({
    shipmentId: shipment.id,
    to: "CANCELLED",
    source: "admin_cancel",
    actorId: input.actorId,
    allowRegressionCheck: false,
  });

  await auditCheckoutEvent({
    actorId: input.actorId,
    entityType: "Shipment",
    entityId: shipment.id,
    event: "shipment_cancelled",
    metadata: { reason: input.reason.slice(0, 200) },
  });
}

export async function transitionShipmentStatus(input: {
  shipmentId: string;
  to: ShipmentStatus;
  source: string;
  actorId?: string | null;
  allowRegressionCheck?: boolean;
}): Promise<void> {
  const shipment = await prisma.shipment.findUniqueOrThrow({
    where: { id: input.shipmentId },
  });
  if (shipment.status === input.to) return;

  if (input.allowRegressionCheck !== false && wouldRegressShipment(shipment.status, input.to)) {
    return; // ignore delayed webhook regression silently
  }

  try {
    assertShipmentTransition(shipment.status, input.to);
  } catch {
    if (wouldRegressShipment(shipment.status, input.to)) return;
    throw new Error(`Invalid shipment transition ${shipment.status} → ${input.to}`);
  }

  await prisma.shipment.update({
    where: { id: shipment.id },
    data: {
      status: input.to,
      ...(input.to === "PICKED_UP" ? { pickedUpAt: new Date(), shippedAt: new Date() } : {}),
      ...(input.to === "IN_TRANSIT" && !shipment.shippedAt
        ? { shippedAt: new Date(), pickedUpAt: shipment.pickedUpAt ?? new Date() }
        : {}),
      ...(input.to === "DELIVERED" ? { deliveredAt: new Date() } : {}),
    },
  });

  // Order status mirrors only for customer-visible logistics milestones
  if (input.to === "PICKED_UP" || input.to === "IN_TRANSIT") {
    const order = await prisma.order.findUniqueOrThrow({ where: { id: shipment.orderId } });
    if (["PACKED", "CONFIRMED", "IN_PRODUCTION", "QUALITY_CHECK", "PAID"].includes(order.status)) {
      try {
        await transitionOrderStatus(prisma, {
          orderId: order.id,
          to: "SHIPPED",
          changedByUserId: input.actorId,
          reason: `shipment_${input.to.toLowerCase()}`,
          isCustomerVisible: true,
        });
      } catch {
        /* order may already be past */
      }
    }
    await enqueueNotification({
      templateCode: "shipment_dispatch",
      dedupeKey: `ship_dispatch:${shipment.id}`,
      orderId: shipment.orderId,
      recipientMasked: "customer",
      payload: { shipmentPublicId: shipment.publicId },
    });
  }
  if (input.to === "OUT_FOR_DELIVERY") {
    await enqueueNotification({
      templateCode: "out_for_delivery",
      dedupeKey: `ofd:${shipment.id}`,
      orderId: shipment.orderId,
      recipientMasked: "customer",
      payload: {},
    });
  }
  if (input.to === "DELIVERED") {
    try {
      await transitionOrderStatus(prisma, {
        orderId: shipment.orderId,
        to: "DELIVERED",
        changedByUserId: input.actorId,
        reason: "shipment_delivered",
        isCustomerVisible: true,
      });
    } catch {
      /* ignore */
    }
    await enqueueNotification({
      templateCode: "delivered",
      dedupeKey: `delivered:${shipment.id}`,
      orderId: shipment.orderId,
      recipientMasked: "customer",
      payload: {},
    });
  }
}

export async function ingestTrackingEvent(input: {
  shipmentId: string;
  providerEventId: string;
  status: string;
  location?: string | null;
  description?: string | null;
  eventAt: Date;
  payloadHash?: string | null;
  isCustomerVisible?: boolean;
  applyStatus?: boolean;
}): Promise<{ created: boolean }> {
  try {
    await prisma.shipmentTrackingEvent.create({
      data: {
        shipmentId: input.shipmentId,
        providerEventId: input.providerEventId.slice(0, 160),
        status: input.status.slice(0, 80),
        normalizedStatus: mapProviderStatusToShipment(input.status).slice(0, 80),
        location: input.location?.slice(0, 200) ?? null,
        description: sanitizeTrackingText(input.description),
        isCustomerVisible: input.isCustomerVisible ?? true,
        payloadHash: input.payloadHash ?? null,
        eventAt: input.eventAt,
      },
    });
  } catch {
    return { created: false };
  }

  if (input.applyStatus !== false) {
    const mapped = mapProviderStatusToShipment(input.status) as ShipmentStatus;
    await transitionShipmentStatus({
      shipmentId: input.shipmentId,
      to: mapped,
      source: "tracking_event",
    });
  }

  return { created: true };
}

function sanitizeTrackingText(text: string | null | undefined): string | null {
  if (!text) return null;
  return text
    .replace(/<[^>]*>/g, "")
    .replace(/token|password|secret|api[_-]?key/gi, "[redacted]")
    .slice(0, 500);
}

export { verifyShiprocketWebhookSecret } from "@/lib/shipping/webhook-secret";

export async function processShiprocketWebhook(input: {
  rawBody: string;
  apiKeyHeader: string | null;
}): Promise<{ ok: boolean; duplicate?: boolean; error?: string }> {
  const env = getShiprocketEnv();
  if (!env.webhookSecret) {
    return { ok: false, error: "Webhook secret not configured" };
  }
  if (!verifyShiprocketWebhookSecret(input.apiKeyHeader, env.webhookSecret)) {
    return { ok: false, error: "Invalid webhook authentication" };
  }

  let payload: Record<string, unknown>;
  try {
    payload = JSON.parse(input.rawBody) as Record<string, unknown>;
  } catch {
    return { ok: false, error: "Invalid JSON" };
  }

  const awb = String(payload.awb ?? payload.awb_code ?? "");
  const currentStatus = String(
    payload.current_status ?? payload.shipment_status ?? payload.status ?? "UPDATE",
  );
  const eventId =
    String(payload.sr_order_id ?? payload.order_id ?? "") +
    "|" +
    awb +
    "|" +
    currentStatus +
    "|" +
    String(payload.current_timestamp ?? payload.timestamp ?? "");
  const providerEventId = createHash("sha256").update(eventId).digest("hex").slice(0, 190);
  const payloadHash = createHash("sha256").update(input.rawBody).digest("hex");

  const existing = await prisma.shippingWebhookEvent.findUnique({
    where: { providerEventId },
  });
  if (existing?.processStatus === "PROCESSED") {
    return { ok: true, duplicate: true };
  }

  const webhookRow =
    existing ??
    (await prisma.shippingWebhookEvent.create({
      data: {
        providerEventId,
        eventType: currentStatus.slice(0, 120),
        payloadHash,
        processStatus: "RECEIVED",
      },
    }));

  try {
    const shipment = awb
      ? await prisma.shipment.findFirst({ where: { awbNumber: awb } })
      : null;
    if (!shipment) {
      await prisma.shippingWebhookEvent.update({
        where: { id: webhookRow.id },
        data: {
          processStatus: "IGNORED",
          errorSummary: "No matching shipment",
          processedAt: new Date(),
        },
      });
      return { ok: true };
    }

    const eventAt = payload.current_timestamp
      ? new Date(String(payload.current_timestamp))
      : new Date();

    await ingestTrackingEvent({
      shipmentId: shipment.id,
      providerEventId: providerEventId.slice(0, 160),
      status: currentStatus,
      location: payload.current_location ? String(payload.current_location) : null,
      description: payload.current_status ? String(payload.current_status) : null,
      eventAt: Number.isNaN(eventAt.getTime()) ? new Date() : eventAt,
      payloadHash,
      isCustomerVisible: !/exception|internal/i.test(currentStatus),
    });

    await prisma.shippingWebhookEvent.update({
      where: { id: webhookRow.id },
      data: { processStatus: "PROCESSED", processedAt: new Date() },
    });
    return { ok: true };
  } catch (err) {
    await prisma.shippingWebhookEvent.update({
      where: { id: webhookRow.id },
      data: {
        processStatus: "FAILED",
        errorSummary: (err instanceof Error ? err.message : "failed").slice(0, 500),
        processedAt: new Date(),
      },
    });
    return { ok: false, error: "Processing failed" };
  }
}
