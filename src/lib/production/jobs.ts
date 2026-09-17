import "server-only";

import { randomBytes } from "crypto";
import type { ProductionStatus, Prisma, QcResult } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { auditCheckoutEvent } from "@/lib/checkout/audit";
import {
  assertProductionTransition,
  isProductionCompleteForShipping,
} from "@/lib/fulfilment/state-machine-rules";
import { enqueueNotification } from "@/lib/notifications/outbox";

type Db = Prisma.TransactionClient | typeof prisma;

function publicId(prefix: string): string {
  return `${prefix}_${randomBytes(10).toString("hex")}`;
}

const CUSTOMER_VISIBLE_MILESTONES: Partial<Record<ProductionStatus, string>> = {
  IN_PRODUCTION: "Production started",
  QUALITY_CHECK: "Quality check in progress",
  READY_TO_PACK: "Production completed",
  PACKED: "Order packed",
  COMPLETED: "Production completed",
};

/** Create production jobs idempotently for personalized / made-to-order lines. */
export async function ensureProductionJobsForOrder(
  orderId: string,
  db: Db = prisma,
): Promise<number> {
  const items = await db.orderItem.findMany({ where: { orderId } });
  let created = 0;
  for (const item of items) {
    if (item.productionStatus === "NOT_REQUIRED") continue;
    const existing = await db.productionJob.findFirst({
      where: {
        orderItemId: item.id,
        status: { notIn: ["CANCELLED", "COMPLETED"] },
      },
    });
    if (existing) continue;

    const anyJob = await db.productionJob.findFirst({
      where: { orderItemId: item.id },
    });
    if (anyJob && anyJob.status === "COMPLETED") continue;

    await db.productionJob.create({
      data: {
        publicId: publicId("pj"),
        orderItemId: item.id,
        status: item.productionStatus === "PENDING" ? "PENDING" : "PENDING",
        priority: 3,
      },
    });
    created += 1;
  }
  if (created > 0) {
    await auditCheckoutEvent({
      entityType: "Order",
      entityId: orderId,
      event: "production_jobs_ensured",
      metadata: { created },
    });
  }
  return created;
}

export async function transitionProductionJob(input: {
  jobId: string;
  to: ProductionStatus;
  actorId?: string | null;
  reason?: string | null;
  qcResult?: QcResult;
  qcNotes?: string | null;
  internalNotes?: string | null;
  assignedToId?: string | null;
}): Promise<{ jobId: string; status: ProductionStatus }> {
  const job = await prisma.productionJob.findUniqueOrThrow({
    where: { id: input.jobId },
    include: { orderItem: { include: { order: true } } },
  });

  if (job.status === input.to) {
    return { jobId: job.id, status: job.status };
  }
  assertProductionTransition(job.status, input.to);

  if (input.to === "REWORK_REQUIRED" && !input.reason?.trim()) {
    throw new Error("Rework requires a reason");
  }

  if (input.to === "COMPLETED" || input.to === "READY_TO_PACK" || input.to === "PACKED") {
    const qcRequired = job.status === "QUALITY_CHECK" || input.to === "COMPLETED";
    if (qcRequired && job.qcResult !== "PASSED" && input.qcResult !== "PASSED") {
      throw new Error("Quality check must pass before completion");
    }
  }

  const data: Prisma.ProductionJobUpdateInput = {
    status: input.to,
    ...(input.assignedToId !== undefined
      ? { assignedTo: input.assignedToId ? { connect: { id: input.assignedToId } } : { disconnect: true } }
      : {}),
    ...(input.internalNotes != null ? { internalNotes: input.internalNotes.slice(0, 5000) } : {}),
    ...(input.qcResult ? { qcResult: input.qcResult } : {}),
    ...(input.qcNotes != null ? { qcNotes: input.qcNotes.slice(0, 500) } : {}),
    ...(input.to === "IN_PRODUCTION" && !job.startedAt ? { startedAt: new Date() } : {}),
    ...(input.to === "COMPLETED" || input.to === "PACKED" || input.to === "READY_TO_PACK"
      ? { completedAt: job.completedAt ?? new Date(), qcResult: input.qcResult ?? "PASSED" }
      : {}),
    ...(input.to === "REWORK_REQUIRED" ? { reworkCount: { increment: 1 }, qcResult: "FAILED" } : {}),
  };

  const updated = await prisma.productionJob.update({
    where: { id: job.id },
    data,
  });

  await prisma.orderItem.update({
    where: { id: job.orderItemId },
    data: { productionStatus: input.to },
  });

  await auditCheckoutEvent({
    actorId: input.actorId,
    entityType: "ProductionJob",
    entityId: job.id,
    event: "production_transition",
    metadata: {
      from: job.status,
      to: input.to,
      reason: input.reason?.slice(0, 200) ?? null,
    },
  });

  const milestone = CUSTOMER_VISIBLE_MILESTONES[input.to];
  if (milestone) {
    await prisma.orderStatusHistory.create({
      data: {
        orderId: job.orderItem.orderId,
        previousStatus: job.orderItem.order.status,
        newStatus: job.orderItem.order.status,
        changedByUserId: input.actorId ?? null,
        reason: milestone,
        isCustomerVisible: true,
      },
    });
    await enqueueNotification({
      templateCode:
        input.to === "IN_PRODUCTION"
          ? "production_started"
          : input.to === "PACKED"
            ? "order_packed"
            : "production_completed",
      orderId: job.orderItem.orderId,
      dedupeKey: `prod:${job.id}:${input.to}`,
      channel: "EMAIL",
      recipientMasked: "customer",
      payload: {
        orderNumber: job.orderItem.order.orderNumber,
        milestone,
      },
    });
  }

  // Roll up order production status
  await refreshOrderProductionStatus(job.orderItem.orderId);

  return { jobId: updated.id, status: updated.status };
}

export async function refreshOrderProductionStatus(orderId: string): Promise<void> {
  const items = await prisma.orderItem.findMany({ where: { orderId } });
  const relevant = items.filter((i) => i.productionStatus !== "NOT_REQUIRED");
  if (!relevant.length) {
    await prisma.order.update({
      where: { id: orderId },
      data: { productionStatus: "NOT_REQUIRED" },
    });
    return;
  }
  if (relevant.every((i) => isProductionCompleteForShipping(i.productionStatus))) {
    await prisma.order.update({
      where: { id: orderId },
      data: { productionStatus: "COMPLETED" },
    });
    return;
  }
  if (relevant.some((i) => i.productionStatus === "IN_PRODUCTION" || i.productionStatus === "QUALITY_CHECK")) {
    await prisma.order.update({
      where: { id: orderId },
      data: { productionStatus: "IN_PRODUCTION" },
    });
    return;
  }
  await prisma.order.update({
    where: { id: orderId },
    data: { productionStatus: "PENDING" },
  });
}

export async function assertOrderReadyForShipment(orderId: string): Promise<void> {
  const items = await prisma.orderItem.findMany({ where: { orderId } });
  for (const item of items) {
    if (!isProductionCompleteForShipping(item.productionStatus)) {
      throw new Error(
        `Item ${item.sku} production incomplete (${item.productionStatus}) — cannot ship`,
      );
    }
  }
}
