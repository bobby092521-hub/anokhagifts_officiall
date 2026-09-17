import "server-only";

import type { Prisma, ProductionStatus } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { auditCheckoutEvent } from "@/lib/checkout/audit";

type Db = Prisma.TransactionClient | typeof prisma;

/** When false (default), skip restore for personalized lines already COMPLETED/PACKED unless admin override. */
export const ALLOW_INVENTORY_RESTORE_AFTER_PERSONALIZED_PACKED = false;

const BLOCKED_PERSONALIZED_RESTORE: ProductionStatus[] = ["COMPLETED", "PACKED"];

function cancellationNote(cancellationId: string): string {
  return `cancel_restore:cancellation:${cancellationId}`;
}

export type RestoreInventoryResult = {
  restoredLines: number;
  skippedLines: number;
};

/**
 * Idempotent inventory restore for a cancellation. Never drives quantity negative.
 * Skips made-to-order SKUs and lines already restored for the same cancellationId.
 */
export async function restoreInventoryForCancelledOrder(input: {
  orderId: string;
  cancellationId: string;
  actorId?: string | null;
  reason?: string;
  allowPackedPersonalizedRestore?: boolean;
  db?: Db;
}): Promise<RestoreInventoryResult> {
  const db = input.db ?? prisma;
  const note = cancellationNote(input.cancellationId);
  let restoredLines = 0;
  let skippedLines = 0;

  const items = await db.orderItem.findMany({ where: { orderId: input.orderId } });

  for (const item of items) {
    const variantId = item.variantIdSnapshot;
    if (!variantId) {
      skippedLines += 1;
      continue;
    }

    const variant = await db.productVariant.findUnique({
      where: { id: variantId },
      include: { product: true },
    });
    if (!variant) {
      skippedLines += 1;
      continue;
    }

    if (variant.product.isMadeToOrder) {
      skippedLines += 1;
      continue;
    }

    if (variant.inventoryPolicy === "CONTINUE") {
      skippedLines += 1;
      continue;
    }

    const isPersonalized =
      item.productionStatus !== "NOT_REQUIRED" ||
      Boolean(item.personalizationDataHash || item.personalizationTemplateId);

    if (
      isPersonalized &&
      BLOCKED_PERSONALIZED_RESTORE.includes(item.productionStatus) &&
      !(input.allowPackedPersonalizedRestore ?? ALLOW_INVENTORY_RESTORE_AFTER_PERSONALIZED_PACKED)
    ) {
      skippedLines += 1;
      continue;
    }

    const existingAdj = await db.inventoryAdjustment.findFirst({
      where: {
        variantId,
        reason: "cancel_restore",
        note,
      },
    });
    if (existingAdj) {
      skippedLines += 1;
      continue;
    }

    const qty = item.quantity;
    if (qty <= 0) {
      skippedLines += 1;
      continue;
    }

    const previousQuantity = variant.inventoryQuantity;
    const newQuantity = previousQuantity + qty;

    await db.productVariant.update({
      where: { id: variantId },
      data: { inventoryQuantity: { increment: qty } },
    });

    await db.inventoryAdjustment.create({
      data: {
        variantId,
        previousQuantity,
        adjustmentQuantity: qty,
        newQuantity,
        reason: "cancel_restore",
        note,
        actorId: input.actorId ?? null,
      },
    });

    restoredLines += 1;
  }

  if (restoredLines > 0) {
    await auditCheckoutEvent({
      actorId: input.actorId,
      entityType: "OrderCancellation",
      entityId: input.cancellationId,
      event: "inventory_restored",
      metadata: {
        orderId: input.orderId,
        restoredLines,
        skippedLines,
        reason: input.reason?.slice(0, 120) ?? null,
      },
    });
  }

  return { restoredLines, skippedLines };
}
