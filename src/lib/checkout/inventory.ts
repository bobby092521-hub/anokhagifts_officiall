import "server-only";

import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { INVENTORY_RESERVATION_TTL_MINUTES } from "@/lib/checkout/config";

type Db = Prisma.TransactionClient | typeof prisma;

export type ReservationLine = {
  variantId: string;
  quantity: number;
  isMadeToOrder: boolean;
  inventoryPolicy: "DENY" | "CONTINUE";
};

function expiresAtFromNow(): Date {
  return new Date(Date.now() + INVENTORY_RESERVATION_TTL_MINUTES * 60 * 1000);
}

/**
 * Soft-hold stock for online checkout. Made-to-order and CONTINUE policy skip holds.
 * Uses conditional updates so quantity never goes negative.
 */
export async function reserveInventoryForAttempt(input: {
  checkoutAttemptId: string;
  userId?: string | null;
  lines: ReservationLine[];
  db?: Db;
}): Promise<{ ok: true } | { ok: false; error: string; variantId?: string }> {
  const db = input.db ?? prisma;
  const expiresAt = expiresAtFromNow();

  for (const line of input.lines) {
    if (line.isMadeToOrder || line.inventoryPolicy === "CONTINUE") continue;
    if (line.quantity <= 0) continue;

    const updated = await db.productVariant.updateMany({
      where: {
        id: line.variantId,
        inventoryQuantity: { gte: line.quantity },
      },
      data: {
        inventoryQuantity: { decrement: line.quantity },
      },
    });
    if (updated.count !== 1) {
      return {
        ok: false,
        error: "Insufficient inventory for one or more items.",
        variantId: line.variantId,
      };
    }

    const variant = await db.productVariant.findUniqueOrThrow({
      where: { id: line.variantId },
    });

    await db.inventoryReservation.upsert({
      where: {
        checkoutAttemptId_variantId: {
          checkoutAttemptId: input.checkoutAttemptId,
          variantId: line.variantId,
        },
      },
      create: {
        checkoutAttemptId: input.checkoutAttemptId,
        variantId: line.variantId,
        userId: input.userId ?? null,
        quantity: line.quantity,
        status: "RESERVED",
        expiresAt,
      },
      update: {
        quantity: line.quantity,
        status: "RESERVED",
        expiresAt,
        userId: input.userId ?? null,
      },
    });

    await db.inventoryAdjustment.create({
      data: {
        variantId: line.variantId,
        previousQuantity: variant.inventoryQuantity + line.quantity,
        adjustmentQuantity: -line.quantity,
        newQuantity: variant.inventoryQuantity,
        reason: "checkout_reservation",
        note: `attempt:${input.checkoutAttemptId}`,
        actorId: input.userId ?? null,
      },
    });
  }

  return { ok: true };
}

/** Mark reservations FINALIZED after verified payment / COD — stock already deducted on reserve or deducted here for COD. */
export async function finalizeInventoryReservations(
  checkoutAttemptId: string,
  db: Db = prisma,
): Promise<void> {
  await db.inventoryReservation.updateMany({
    where: { checkoutAttemptId, status: "RESERVED" },
    data: { status: "FINALIZED" },
  });
}

/** COD path: deduct stock at placement (idempotent per attempt+variant). */
export async function deductInventoryForCod(input: {
  checkoutAttemptId: string;
  userId?: string | null;
  lines: ReservationLine[];
  db?: Db;
}): Promise<{ ok: true } | { ok: false; error: string; variantId?: string }> {
  const reserved = await reserveInventoryForAttempt(input);
  if (!reserved.ok) return reserved;
  await finalizeInventoryReservations(input.checkoutAttemptId, input.db ?? prisma);
  return { ok: true };
}

export async function releaseInventoryReservations(
  checkoutAttemptId: string,
  db: Db = prisma,
): Promise<void> {
  const rows = await db.inventoryReservation.findMany({
    where: { checkoutAttemptId, status: "RESERVED" },
  });
  for (const row of rows) {
    const variant = await db.productVariant.findUniqueOrThrow({
      where: { id: row.variantId },
    });
    await db.productVariant.update({
      where: { id: row.variantId },
      data: { inventoryQuantity: { increment: row.quantity } },
    });
    await db.inventoryReservation.update({
      where: { id: row.id },
      data: { status: "RELEASED" },
    });
    await db.inventoryAdjustment.create({
      data: {
        variantId: row.variantId,
        previousQuantity: variant.inventoryQuantity,
        adjustmentQuantity: row.quantity,
        newQuantity: variant.inventoryQuantity + row.quantity,
        reason: "checkout_reservation_release",
        note: `attempt:${checkoutAttemptId}`,
        actorId: row.userId,
      },
    });
  }
}

export async function expireStaleInventoryReservations(db: Db = prisma): Promise<number> {
  const stale = await db.inventoryReservation.findMany({
    where: { status: "RESERVED", expiresAt: { lte: new Date() } },
  });
  for (const row of stale) {
    await releaseInventoryReservations(row.checkoutAttemptId, db);
    await db.inventoryReservation.updateMany({
      where: { id: row.id, status: "RELEASED" },
      data: { status: "EXPIRED" },
    });
  }
  return stale.length;
}
