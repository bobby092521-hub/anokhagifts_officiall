import "server-only";

import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { expireStaleInventoryReservations } from "@/lib/checkout/inventory";
import { processNotificationOutbox } from "@/lib/notifications/outbox";
import { reconcilePendingRefunds } from "@/lib/payments/refunds";

export async function runBackgroundJob<T extends Record<string, unknown>>(
  jobName: string,
  fn: () => Promise<{ summary?: T }>,
): Promise<{ runId: string; summary?: T }> {
  const run = await prisma.backgroundJobRun.create({
    data: {
      jobName: jobName.slice(0, 80),
      status: "RUNNING",
    },
  });

  try {
    const result = await fn();
    await prisma.backgroundJobRun.update({
      where: { id: run.id },
      data: {
        status: "SUCCESS",
        summary: (result.summary ?? {}) as Prisma.InputJsonValue,
        finishedAt: new Date(),
      },
    });
    return { runId: run.id, summary: result.summary };
  } catch (e) {
    const message = e instanceof Error ? e.message : "Job failed";
    await prisma.backgroundJobRun.update({
      where: { id: run.id },
      data: {
        status: "FAILED",
        summary: { error: message.slice(0, 500) } as Prisma.InputJsonValue,
        finishedAt: new Date(),
      },
    });
    throw e;
  }
}

export async function runNotificationOutboxJob(opts?: {
  limit?: number;
}): Promise<{ runId: string }> {
  const { runId } = await runBackgroundJob("notification_outbox", async () => {
    const summary = await processNotificationOutbox({ limit: opts?.limit ?? 50 });
    return { summary };
  });
  return { runId };
}

export async function runInventoryExpiryJob(): Promise<{ runId: string }> {
  const { runId } = await runBackgroundJob("inventory_expiry", async () => {
    const expired = await expireStaleInventoryReservations();
    return { summary: { expired } };
  });
  return { runId };
}

/** Stub: reconcile shipment tracking / webhook gaps (Phase 7 placeholder). */
export async function runShipmentReconcileJob(): Promise<{ runId: string }> {
  const { runId } = await runBackgroundJob("shipment_reconcile", async () => {
    return {
      summary: {
        message: "Shipment reconcile stub — implement provider polling when enabled.",
        checked: 0,
      },
    };
  });
  return { runId };
}

export async function runRefundReconcileJob(): Promise<{ runId: string }> {
  const { runId } = await runBackgroundJob("refund_reconcile", async () => {
    const summary = await reconcilePendingRefunds();
    return { summary };
  });
  return { runId };
}
