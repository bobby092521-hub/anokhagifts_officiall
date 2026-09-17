import type {
  CancellationStatus,
  NotificationOutboxStatus,
  ProductionStatus,
  RefundStatus,
  ShipmentStatus,
} from "@prisma/client";

/** Production job / item production status transitions (separate from Order status). */
export const PRODUCTION_TRANSITIONS: Record<
  ProductionStatus,
  readonly ProductionStatus[]
> = {
  NOT_REQUIRED: [],
  PENDING: ["ARTWORK_READY", "APPROVED", "IN_PRODUCTION", "ON_HOLD", "CANCELLED"],
  DESIGN_REVIEW: ["ARTWORK_READY", "APPROVED", "REWORK_REQUIRED", "ON_HOLD", "CANCELLED"],
  ARTWORK_READY: ["APPROVED", "REWORK_REQUIRED", "ON_HOLD", "CANCELLED"],
  APPROVED: ["IN_PRODUCTION", "PRINTING", "ON_HOLD", "CANCELLED"],
  PRINTING: ["FRAMING", "IN_PRODUCTION", "QUALITY_CHECK", "ON_HOLD", "CANCELLED"],
  FRAMING: ["QUALITY_CHECK", "IN_PRODUCTION", "ON_HOLD", "CANCELLED"],
  IN_PRODUCTION: ["QUALITY_CHECK", "REWORK_REQUIRED", "ON_HOLD", "CANCELLED"],
  QUALITY_CHECK: ["READY_TO_PACK", "PACKED", "REWORK_REQUIRED", "COMPLETED", "ON_HOLD", "CANCELLED"],
  REWORK_REQUIRED: ["IN_PRODUCTION", "ARTWORK_READY", "ON_HOLD", "CANCELLED"],
  READY_TO_PACK: ["PACKED", "COMPLETED", "ON_HOLD", "CANCELLED"],
  PACKED: ["COMPLETED", "CANCELLED"],
  COMPLETED: [],
  ON_HOLD: ["PENDING", "ARTWORK_READY", "APPROVED", "IN_PRODUCTION", "CANCELLED"],
  REJECTED: ["CANCELLED"],
  CANCELLED: [],
};

/**
 * Shipment status ranking prevents regression from delayed webhooks.
 * Higher rank wins when comparing event order vs current status.
 */
export const SHIPMENT_STATUS_RANK: Record<ShipmentStatus, number> = {
  PENDING: 0,
  SERVICEABILITY_PENDING: 1,
  READY_TO_SHIP: 2,
  CREATED: 3,
  AWB_ASSIGNED: 4,
  LABEL_CREATED: 5,
  PICKUP_SCHEDULED: 6,
  PICKED_UP: 7,
  IN_TRANSIT: 8,
  OUT_FOR_DELIVERY: 9,
  DELIVERED: 100,
  DELIVERY_FAILED: 50,
  FAILED: 40,
  RTO_INITIATED: 60,
  RTO_IN_TRANSIT: 70,
  RTO_DELIVERED: 80,
  RETURNED: 90,
  CANCELLED: 200,
  EXCEPTION: 45,
};

export const SHIPMENT_TRANSITIONS: Record<ShipmentStatus, readonly ShipmentStatus[]> = {
  PENDING: ["SERVICEABILITY_PENDING", "READY_TO_SHIP", "CREATED", "CANCELLED", "EXCEPTION"],
  SERVICEABILITY_PENDING: ["READY_TO_SHIP", "CREATED", "CANCELLED", "EXCEPTION"],
  READY_TO_SHIP: ["CREATED", "CANCELLED", "EXCEPTION"],
  CREATED: ["AWB_ASSIGNED", "CANCELLED", "EXCEPTION", "FAILED"],
  AWB_ASSIGNED: ["LABEL_CREATED", "PICKUP_SCHEDULED", "PICKED_UP", "CANCELLED", "EXCEPTION"],
  LABEL_CREATED: ["PICKUP_SCHEDULED", "PICKED_UP", "CANCELLED", "EXCEPTION"],
  PICKUP_SCHEDULED: ["PICKED_UP", "CANCELLED", "EXCEPTION"],
  PICKED_UP: ["IN_TRANSIT", "OUT_FOR_DELIVERY", "DELIVERED", "DELIVERY_FAILED", "EXCEPTION", "RTO_INITIATED"],
  IN_TRANSIT: ["OUT_FOR_DELIVERY", "DELIVERED", "DELIVERY_FAILED", "EXCEPTION", "RTO_INITIATED"],
  OUT_FOR_DELIVERY: ["DELIVERED", "DELIVERY_FAILED", "EXCEPTION", "RTO_INITIATED"],
  DELIVERED: [],
  DELIVERY_FAILED: ["OUT_FOR_DELIVERY", "IN_TRANSIT", "RTO_INITIATED", "EXCEPTION"],
  FAILED: ["EXCEPTION", "CANCELLED"],
  RTO_INITIATED: ["RTO_IN_TRANSIT", "RTO_DELIVERED", "EXCEPTION"],
  RTO_IN_TRANSIT: ["RTO_DELIVERED", "EXCEPTION"],
  RTO_DELIVERED: ["RETURNED"],
  RETURNED: [],
  CANCELLED: [],
  EXCEPTION: ["IN_TRANSIT", "OUT_FOR_DELIVERY", "DELIVERED", "RTO_INITIATED", "CANCELLED", "PICKED_UP"],
};

export const REFUND_TRANSITIONS: Record<RefundStatus, readonly RefundStatus[]> = {
  REQUESTED: ["PENDING", "PROCESSING", "CANCELLED", "MANUAL_REVIEW"],
  PENDING: ["PROCESSING", "PROCESSED", "FAILED", "CANCELLED", "MANUAL_REVIEW"],
  PROCESSING: ["PROCESSED", "FAILED", "MANUAL_REVIEW"],
  PROCESSED: [],
  FAILED: ["PENDING", "PROCESSING", "MANUAL_REVIEW", "CANCELLED"],
  CANCELLED: [],
  MANUAL_REVIEW: ["PENDING", "PROCESSING", "PROCESSED", "FAILED", "CANCELLED"],
};

export const CANCELLATION_TRANSITIONS: Record<
  CancellationStatus,
  readonly CancellationStatus[]
> = {
  REQUESTED: ["APPROVED", "REJECTED", "IN_PROGRESS", "MANUAL_REVIEW"],
  APPROVED: ["IN_PROGRESS", "MANUAL_REVIEW"],
  REJECTED: [],
  IN_PROGRESS: ["COMPLETED", "FAILED", "MANUAL_REVIEW"],
  COMPLETED: [],
  FAILED: ["IN_PROGRESS", "MANUAL_REVIEW"],
  MANUAL_REVIEW: ["APPROVED", "REJECTED", "IN_PROGRESS", "COMPLETED", "FAILED"],
};

export const NOTIFICATION_OUTBOX_TRANSITIONS: Record<
  NotificationOutboxStatus,
  readonly NotificationOutboxStatus[]
> = {
  PENDING: ["PROCESSING", "CANCELLED"],
  PROCESSING: ["SENT", "FAILED", "DEAD_LETTER"],
  SENT: [],
  FAILED: ["PENDING", "PROCESSING", "DEAD_LETTER", "CANCELLED"],
  DEAD_LETTER: ["PENDING"],
  CANCELLED: [],
};

export function canTransitionProduction(
  from: ProductionStatus,
  to: ProductionStatus,
): boolean {
  if (from === to) return true;
  return PRODUCTION_TRANSITIONS[from]?.includes(to) ?? false;
}

export function assertProductionTransition(
  from: ProductionStatus,
  to: ProductionStatus,
): void {
  if (!canTransitionProduction(from, to)) {
    throw new Error(`Invalid production status transition: ${from} → ${to}`);
  }
}

export function canTransitionShipment(
  from: ShipmentStatus,
  to: ShipmentStatus,
): boolean {
  if (from === to) return true;
  return SHIPMENT_TRANSITIONS[from]?.includes(to) ?? false;
}

/** Reject regression to a lower-ranked operational status (delayed webhooks). */
export function wouldRegressShipment(
  current: ShipmentStatus,
  incoming: ShipmentStatus,
): boolean {
  if (current === incoming) return false;
  if (current === "CANCELLED" || current === "DELIVERED") return true;
  const cur = SHIPMENT_STATUS_RANK[current] ?? 0;
  const next = SHIPMENT_STATUS_RANK[incoming] ?? 0;
  // Allow side branches (exception, delivery failed, RTO) even if rank differs
  const sideBranches: ShipmentStatus[] = [
    "EXCEPTION",
    "DELIVERY_FAILED",
    "RTO_INITIATED",
    "RTO_IN_TRANSIT",
    "RTO_DELIVERED",
    "RETURNED",
    "CANCELLED",
    "FAILED",
  ];
  if (sideBranches.includes(incoming)) return false;
  return next < cur;
}

export function assertShipmentTransition(
  from: ShipmentStatus,
  to: ShipmentStatus,
): void {
  if (wouldRegressShipment(from, to)) {
    throw new Error(`Shipment status regression blocked: ${from} → ${to}`);
  }
  if (!canTransitionShipment(from, to)) {
    throw new Error(`Invalid shipment status transition: ${from} → ${to}`);
  }
}

export function canTransitionRefund(from: RefundStatus, to: RefundStatus): boolean {
  if (from === to) return true;
  return REFUND_TRANSITIONS[from]?.includes(to) ?? false;
}

export function assertRefundTransition(from: RefundStatus, to: RefundStatus): void {
  if (!canTransitionRefund(from, to)) {
    throw new Error(`Invalid refund status transition: ${from} → ${to}`);
  }
}

export function canTransitionCancellation(
  from: CancellationStatus,
  to: CancellationStatus,
): boolean {
  if (from === to) return true;
  return CANCELLATION_TRANSITIONS[from]?.includes(to) ?? false;
}

export function assertCancellationTransition(
  from: CancellationStatus,
  to: CancellationStatus,
): void {
  if (!canTransitionCancellation(from, to)) {
    throw new Error(`Invalid cancellation status transition: ${from} → ${to}`);
  }
}

export function canTransitionNotification(
  from: NotificationOutboxStatus,
  to: NotificationOutboxStatus,
): boolean {
  if (from === to) return true;
  return NOTIFICATION_OUTBOX_TRANSITIONS[from]?.includes(to) ?? false;
}

/** Terminal production statuses that allow packing/shipment for personalized items. */
export const PRODUCTION_SHIP_READY: ReadonlySet<ProductionStatus> = new Set([
  "NOT_REQUIRED",
  "READY_TO_PACK",
  "PACKED",
  "COMPLETED",
]);

export function isProductionCompleteForShipping(status: ProductionStatus): boolean {
  return PRODUCTION_SHIP_READY.has(status);
}
