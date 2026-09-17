import "server-only";

import { randomBytes } from "node:crypto";
import type { CancellationStatus, ProductionStatus, ShipmentStatus } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { auditCheckoutEvent } from "@/lib/checkout/audit";
import { transitionOrderStatus } from "@/lib/checkout/state-machines";
import {
  assertCancellationTransition,
  assertProductionTransition,
} from "@/lib/fulfilment/state-machine-rules";
import { restoreInventoryForCancelledOrder } from "@/lib/fulfilment/inventory-restore";
import { enqueueNotification } from "@/lib/notifications/outbox";
import { initiateFullRefund } from "@/lib/payments/refunds";
import { getShippingProvider } from "@/lib/shipping/config";
import { transitionShipmentStatus } from "@/lib/shipping/shipments";

/** Production statuses meaning physical production has started (personalized gate). */
export const PRODUCTION_STARTED_STATUSES: readonly ProductionStatus[] = [
  "IN_PRODUCTION",
  "PRINTING",
  "FRAMING",
  "QUALITY_CHECK",
  "READY_TO_PACK",
  "PACKED",
  "COMPLETED",
] as const;

/** Shipment statuses after which cancellation is blocked. */
export const SHIPMENT_BLOCK_STATUSES: readonly ShipmentStatus[] = [
  "PICKED_UP",
  "IN_TRANSIT",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
] as const;

export type CancellationActorKind = "customer" | "admin";

export type CancellationEligibility = {
  eligible: boolean;
  disposition: "ALLOW" | "MANUAL_REVIEW" | "BLOCK";
  reasons: string[];
  requiresRefund: boolean;
};

export type SagaStepName =
  | "stop_jobs"
  | "cancel_shipment"
  | "restore_inventory"
  | "initiate_refund"
  | "finalize_order"
  | "notify";

export type SagaProgress = {
  steps: Partial<
    Record<
      SagaStepName,
      { status: "pending" | "done" | "skipped" | "failed"; at?: string; detail?: string }
    >
  >;
};

function cancellationPublicId(): string {
  return `cnl_${randomBytes(10).toString("hex")}`;
}

function isPersonalizedItem(item: {
  productionStatus: ProductionStatus;
  personalizationDataHash: string | null;
  personalizationTemplateId: string | null;
}): boolean {
  return (
    item.productionStatus !== "NOT_REQUIRED" ||
    Boolean(item.personalizationDataHash || item.personalizationTemplateId)
  );
}

function productionHasStarted(status: ProductionStatus): boolean {
  return (PRODUCTION_STARTED_STATUSES as readonly string[]).includes(status);
}

function shipmentBlocksCancel(status: ShipmentStatus): boolean {
  if ((SHIPMENT_BLOCK_STATUSES as readonly string[]).includes(status)) return true;
  if (status === "PICKED_UP" || status === "IN_TRANSIT") return true;
  return false;
}

export async function evaluateCancellationEligibility(
  orderId: string,
  actorKind: CancellationActorKind,
): Promise<CancellationEligibility> {
  const reasons: string[] = [];
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      items: true,
      payments: { orderBy: { createdAt: "desc" }, take: 1 },
      shipments: true,
      cancellations: {
        where: { status: { in: ["REQUESTED", "APPROVED", "IN_PROGRESS", "MANUAL_REVIEW"] } },
      },
    },
  });

  if (!order) {
    return { eligible: false, disposition: "BLOCK", reasons: ["Order not found"], requiresRefund: false };
  }

  if (order.status === "CANCELLED" || order.status === "REFUNDED") {
    return { eligible: false, disposition: "BLOCK", reasons: ["Order already cancelled"], requiresRefund: false };
  }

  if (order.status === "SHIPPED" || order.status === "DELIVERED") {
    return {
      eligible: false,
      disposition: "BLOCK",
      reasons: [`Order status ${order.status} blocks cancellation`],
      requiresRefund: false,
    };
  }

  if (order.cancellations.length > 0) {
    return { eligible: false, disposition: "BLOCK", reasons: ["Cancellation already in progress"], requiresRefund: false };
  }

  const activeShipment = order.shipments.find(
    (s) => s.status !== "CANCELLED" && s.status !== "FAILED" && s.status !== "RETURNED",
  );
  if (activeShipment && shipmentBlocksCancel(activeShipment.status)) {
    return {
      eligible: false,
      disposition: "BLOCK",
      reasons: [`Shipment status ${activeShipment.status} blocks cancellation`],
      requiresRefund: false,
    };
  }

  const payment = order.payments[0];
  const isCod = payment?.method === "COD";
  const isPaidOnline = payment?.status === "CAPTURED" || payment?.status === "PARTIALLY_REFUNDED";
  const requiresRefund = Boolean(isPaidOnline && !isCod);

  let disposition: CancellationEligibility["disposition"] = "ALLOW";

  for (const item of order.items) {
    if (!isPersonalizedItem(item)) continue;
    if (productionHasStarted(item.productionStatus)) {
      if (actorKind === "customer") {
        disposition = "MANUAL_REVIEW";
        reasons.push(
          "Personalized production has started — customer cancellation requires manual review",
        );
      }
    }
  }

  if (order.productionStatus !== "NOT_REQUIRED" && productionHasStarted(order.productionStatus)) {
    if (actorKind === "customer" && disposition === "ALLOW") {
      disposition = "MANUAL_REVIEW";
      reasons.push("Order production has started — manual review required");
    }
  }

  if (disposition === "MANUAL_REVIEW") {
    return { eligible: true, disposition, reasons, requiresRefund };
  }

  if (isCod && payment && !["CREATED", "PENDING", "AUTHORIZED"].includes(payment.status)) {
    /* COD confirmed — cancel allowed, no Razorpay refund */
  }

  return {
    eligible: true,
    disposition: "ALLOW",
    reasons,
    requiresRefund,
  };
}

async function setCancellationStatus(
  cancellationId: string,
  to: CancellationStatus,
): Promise<void> {
  const row = await prisma.orderCancellation.findUniqueOrThrow({ where: { id: cancellationId } });
  if (row.status === to) return;
  assertCancellationTransition(row.status, to);
  await prisma.orderCancellation.update({
    where: { id: cancellationId },
    data: {
      status: to,
      ...(to === "COMPLETED" ? { completedAt: new Date() } : {}),
    },
  });
}

function readSagaProgress(raw: unknown): SagaProgress {
  if (!raw || typeof raw !== "object") return { steps: {} };
  const steps = (raw as SagaProgress).steps;
  return { steps: steps && typeof steps === "object" ? steps : {} };
}

async function markSagaStep(
  cancellationId: string,
  step: SagaStepName,
  patch: { status: "done" | "skipped" | "failed"; detail?: string },
): Promise<void> {
  const row = await prisma.orderCancellation.findUniqueOrThrow({ where: { id: cancellationId } });
  const progress = readSagaProgress(row.sagaProgress);
  progress.steps[step] = {
    status: patch.status,
    at: new Date().toISOString(),
    detail: patch.detail?.slice(0, 300),
  };
  await prisma.orderCancellation.update({
    where: { id: cancellationId },
    data: { sagaProgress: progress as object },
  });
}

export async function requestCancellation(input: {
  orderId: string;
  reason: string;
  requestedById?: string | null;
  actorKind: CancellationActorKind;
  idempotencyKey: string;
  reviewedById?: string | null;
  autoApproveAdmin?: boolean;
}): Promise<{ cancellationId: string; publicId: string; status: CancellationStatus }> {
  const idempotencyKey = input.idempotencyKey.trim().slice(0, 80);
  const existing = await prisma.orderCancellation.findUnique({ where: { idempotencyKey } });
  if (existing) {
    return {
      cancellationId: existing.id,
      publicId: existing.publicId,
      status: existing.status,
    };
  }

  const eligibility = await evaluateCancellationEligibility(input.orderId, input.actorKind);
  if (!eligibility.eligible || eligibility.disposition === "BLOCK") {
    throw new Error(eligibility.reasons.join("; ") || "Cancellation not allowed");
  }

  let initialStatus: CancellationStatus = "REQUESTED";
  if (eligibility.disposition === "MANUAL_REVIEW") {
    initialStatus = "MANUAL_REVIEW";
  } else if (input.actorKind === "admin" && input.autoApproveAdmin !== false) {
    initialStatus = "APPROVED";
  }

  const row = await prisma.orderCancellation.create({
    data: {
      publicId: cancellationPublicId(),
      orderId: input.orderId,
      status: initialStatus,
      reason: input.reason.slice(0, 500),
      requestedById: input.requestedById ?? null,
      reviewedById: input.reviewedById ?? null,
      idempotencyKey,
      sagaProgress: { steps: {} },
    },
  });

  await auditCheckoutEvent({
    actorId: input.requestedById,
    entityType: "OrderCancellation",
    entityId: row.id,
    event: "cancellation_requested",
    metadata: {
      disposition: eligibility.disposition,
      requiresRefund: eligibility.requiresRefund,
    },
  });

  if (initialStatus === "APPROVED") {
    await executeCancellationSaga({
      cancellationId: row.id,
      actorId: input.requestedById ?? input.reviewedById ?? null,
      allowPackedPersonalizedRestore: input.actorKind === "admin",
    });
  }

  return { cancellationId: row.id, publicId: row.publicId, status: initialStatus };
}

export async function approveCancellation(input: {
  cancellationId: string;
  reviewedById: string;
  reviewNotes?: string;
  allowPackedPersonalizedRestore?: boolean;
}): Promise<void> {
  const row = await prisma.orderCancellation.findUniqueOrThrow({ where: { id: input.cancellationId } });
  if (row.status === "COMPLETED") return;

  await setCancellationStatus(row.id, "APPROVED");
  await prisma.orderCancellation.update({
    where: { id: row.id },
    data: {
      reviewedById: input.reviewedById,
      reviewNotes: input.reviewNotes?.slice(0, 500) ?? null,
    },
  });

  await executeCancellationSaga({
    cancellationId: row.id,
    actorId: input.reviewedById,
    allowPackedPersonalizedRestore: input.allowPackedPersonalizedRestore,
  });
}

export async function executeCancellationSaga(input: {
  cancellationId: string;
  actorId?: string | null;
  allowPackedPersonalizedRestore?: boolean;
}): Promise<void> {
  const cancellation = await prisma.orderCancellation.findUniqueOrThrow({
    where: { id: input.cancellationId },
    include: {
      order: {
        include: {
          payments: { orderBy: { createdAt: "desc" }, take: 1 },
          shipments: true,
          items: { include: { productionJobs: true } },
        },
      },
    },
  });

  if (cancellation.status === "COMPLETED") return;

  const startStatus = cancellation.status;
  if (startStatus === "FAILED") {
    await setCancellationStatus(cancellation.id, "IN_PROGRESS");
  } else if (startStatus === "APPROVED") {
    await setCancellationStatus(cancellation.id, "IN_PROGRESS");
  } else if (startStatus === "REQUESTED") {
    await setCancellationStatus(cancellation.id, "APPROVED");
    await setCancellationStatus(cancellation.id, "IN_PROGRESS");
  } else if (startStatus !== "IN_PROGRESS") {
    throw new Error(`Cannot run cancellation saga from status ${startStatus}`);
  }

  const progress = readSagaProgress(cancellation.sagaProgress);
  const order = cancellation.order;
  const payment = order.payments[0];

  try {
    if (progress.steps.stop_jobs?.status !== "done") {
      for (const item of order.items) {
        for (const job of item.productionJobs) {
          if (job.status === "CANCELLED" || job.status === "COMPLETED") continue;
          try {
            assertProductionTransition(job.status, "CANCELLED");
            await prisma.productionJob.update({
              where: { id: job.id },
              data: { status: "CANCELLED" },
            });
          } catch {
            /* best effort */
          }
        }
        if (item.productionStatus !== "NOT_REQUIRED" && item.productionStatus !== "CANCELLED") {
          await prisma.orderItem.update({
            where: { id: item.id },
            data: { productionStatus: "CANCELLED" },
          });
        }
      }
      await markSagaStep(cancellation.id, "stop_jobs", { status: "done" });
    }

    if (progress.steps.cancel_shipment?.status !== "done") {
      const shipment = order.shipments.find(
        (s) => s.status !== "CANCELLED" && s.status !== "FAILED",
      );
      if (!shipment) {
        await markSagaStep(cancellation.id, "cancel_shipment", { status: "skipped" });
      } else if (shipment.providerShipmentId) {
        try {
          const provider = getShippingProvider();
          await provider.cancelShipment(shipment.providerShipmentId);
          await transitionShipmentStatus({
            shipmentId: shipment.id,
            to: "CANCELLED",
            source: "cancellation_saga",
            actorId: input.actorId,
          });
          await markSagaStep(cancellation.id, "cancel_shipment", { status: "done" });
        } catch (e) {
          await markSagaStep(cancellation.id, "cancel_shipment", {
            status: "failed",
            detail: e instanceof Error ? e.message : "cancel failed",
          });
        }
      } else {
        await transitionShipmentStatus({
          shipmentId: shipment.id,
          to: "CANCELLED",
          source: "cancellation_saga",
          actorId: input.actorId,
        });
        await markSagaStep(cancellation.id, "cancel_shipment", { status: "done" });
      }
    }

    if (progress.steps.restore_inventory?.status !== "done") {
      await restoreInventoryForCancelledOrder({
        orderId: order.id,
        cancellationId: cancellation.id,
        actorId: input.actorId,
        allowPackedPersonalizedRestore: input.allowPackedPersonalizedRestore,
      });
      await markSagaStep(cancellation.id, "restore_inventory", { status: "done" });
    }

    if (progress.steps.initiate_refund?.status !== "done") {
      const eligibility = await evaluateCancellationEligibility(order.id, "admin");
      if (!eligibility.requiresRefund) {
        await markSagaStep(cancellation.id, "initiate_refund", {
          status: "skipped",
          detail: payment?.method === "COD" ? "COD — no online refund" : "No refund required",
        });
      } else {
        const refundKey = `cancel_refund:${cancellation.id}`;
        const refund = await initiateFullRefund({
          orderId: order.id,
          paymentId: payment?.id,
          initiatedById: input.actorId,
          reason: `Cancellation ${cancellation.publicId}`,
          idempotencyKey: refundKey,
          allowCodOffline: true,
        });
        if (!refund.ok && refund.code === "COD_OFFLINE") {
          await markSagaStep(cancellation.id, "initiate_refund", { status: "skipped", detail: refund.error });
        } else if (!refund.ok) {
          await markSagaStep(cancellation.id, "initiate_refund", {
            status: "failed",
            detail: refund.error,
          });
        } else {
          await markSagaStep(cancellation.id, "initiate_refund", { status: "done" });
        }
      }
    }

    if (progress.steps.finalize_order?.status !== "done") {
      if (order.status !== "CANCELLED") {
        await transitionOrderStatus(prisma, {
          orderId: order.id,
          to: "CANCELLED",
          changedByUserId: input.actorId,
          reason: `cancellation:${cancellation.publicId}`,
          isCustomerVisible: true,
        });
      }
      await markSagaStep(cancellation.id, "finalize_order", { status: "done" });
    }

    if (progress.steps.notify?.status !== "done") {
      await enqueueNotification({
        templateCode: "order_cancelled",
        dedupeKey: `cancel:${cancellation.id}`,
        orderId: order.id,
        recipientMasked: "customer",
        payload: { orderNumber: order.orderNumber, reason: cancellation.reason },
      });
      await markSagaStep(cancellation.id, "notify", { status: "done" });
    }

    await setCancellationStatus(cancellation.id, "COMPLETED");
    await auditCheckoutEvent({
      actorId: input.actorId,
      entityType: "OrderCancellation",
      entityId: cancellation.id,
      event: "cancellation_completed",
    });
  } catch (e) {
    await setCancellationStatus(cancellation.id, "FAILED");
    await auditCheckoutEvent({
      actorId: input.actorId,
      entityType: "OrderCancellation",
      entityId: cancellation.id,
      event: "cancellation_failed",
      metadata: { error: (e instanceof Error ? e.message : "saga failed").slice(0, 200) },
    });
    throw e;
  }
}
