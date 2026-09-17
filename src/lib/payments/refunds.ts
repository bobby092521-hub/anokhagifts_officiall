import "server-only";

import { createHash, randomBytes } from "node:crypto";
import { Prisma } from "@prisma/client";
import type { RefundStatus } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { auditCheckoutEvent } from "@/lib/checkout/audit";
import { amountToPaise, roundMoney, toDecimal } from "@/lib/checkout/money";
import { transitionPaymentStatus } from "@/lib/checkout/state-machines";
import { assertRefundTransition } from "@/lib/fulfilment/state-machine-rules";
import { createRazorpaySdk, getRazorpayEnv } from "@/lib/payments/razorpay-client";

type RazorpayPaymentsApi = {
  refund: (paymentId: string, params: Record<string, unknown>) => Promise<{ id?: string; status?: string }>;
  fetchRefund: (
    paymentId: string,
    refundId: string,
  ) => Promise<{ status?: string; amount?: number; currency?: string }>;
};

function razorpayPayments(client: ReturnType<typeof createRazorpaySdk>): RazorpayPaymentsApi {
  return (client as unknown as { payments: RazorpayPaymentsApi }).payments;
}

type Db = Prisma.TransactionClient | typeof prisma;

const REFUND_ACTIVE_STATUSES: RefundStatus[] = [
  "REQUESTED",
  "PENDING",
  "PROCESSING",
  "PROCESSED",
  "MANUAL_REVIEW",
];

function refundPublicId(): string {
  return `rf_${randomBytes(10).toString("hex")}`;
}

export async function computeRefundableBalance(
  paymentId: string,
  db: Db = prisma,
): Promise<{ ok: true; amount: Prisma.Decimal } | { ok: false; error: string }> {
  const payment = await db.payment.findUnique({ where: { id: paymentId } });
  if (!payment) return { ok: false, error: "Payment not found." };
  if (payment.method === "COD") {
    return { ok: false, error: "COD refunds are handled offline; no Razorpay refund." };
  }
  if (payment.status !== "CAPTURED" && payment.status !== "PARTIALLY_REFUNDED") {
    return { ok: false, error: `Payment status ${payment.status} is not refundable.` };
  }

  const refunds = await db.refund.findMany({
    where: {
      paymentId,
      status: { in: REFUND_ACTIVE_STATUSES },
    },
  });

  let reserved = toDecimal(0);
  for (const r of refunds) {
    if (r.status === "PROCESSED" || r.status === "PROCESSING" || r.status === "PENDING") {
      reserved = reserved.add(r.amount);
    } else if (r.status === "REQUESTED" || r.status === "MANUAL_REVIEW") {
      reserved = reserved.add(r.amount);
    }
  }

  const remaining = roundMoney(toDecimal(payment.amount).sub(reserved));
  if (remaining.lte(0)) {
    return { ok: false, error: "No refundable balance remaining." };
  }
  return { ok: true, amount: remaining };
}

async function transitionRefundStatus(
  db: Db,
  refundId: string,
  to: RefundStatus,
  extra?: { providerRefundId?: string; processedAt?: Date },
): Promise<void> {
  const row = await db.refund.findUniqueOrThrow({ where: { id: refundId } });
  if (row.status === to) return;
  assertRefundTransition(row.status, to);
  await db.refund.update({
    where: { id: refundId },
    data: {
      status: to,
      ...(extra?.providerRefundId ? { providerRefundId: extra.providerRefundId } : {}),
      ...(extra?.processedAt ? { processedAt: extra.processedAt } : {}),
    },
  });
}

export type InitiateFullRefundResult =
  | { ok: true; refundId: string; publicId: string; status: RefundStatus }
  | { ok: false; error: string; code?: string };

/**
 * Initiates a full (remaining-balance) Razorpay refund. Permission checks belong to the caller.
 * PROCESSED is only set via webhook/reconcile — never here.
 */
export async function initiateFullRefund(input: {
  orderId: string;
  paymentId?: string;
  initiatedById?: string | null;
  reason?: string;
  idempotencyKey: string;
  /** When true, COD returns offline guidance instead of throwing internally. */
  allowCodOffline?: boolean;
}): Promise<InitiateFullRefundResult> {
  const idempotencyKey = input.idempotencyKey.trim().slice(0, 80);
  if (!idempotencyKey) {
    return { ok: false, error: "idempotencyKey is required.", code: "INVALID_INPUT" };
  }

  const existing = await prisma.refund.findUnique({ where: { idempotencyKey } });
  if (existing) {
    return {
      ok: true,
      refundId: existing.id,
      publicId: existing.publicId,
      status: existing.status,
    };
  }

  const payment =
    input.paymentId != null
      ? await prisma.payment.findFirst({
          where: { id: input.paymentId, orderId: input.orderId },
        })
      : await prisma.payment.findFirst({
          where: { orderId: input.orderId },
          orderBy: { createdAt: "desc" },
        });

  if (!payment) {
    return { ok: false, error: "No payment found for order.", code: "NO_PAYMENT" };
  }

  if (payment.method === "COD") {
    if (input.allowCodOffline) {
      return {
        ok: false,
        error: "COD order — refund must be recorded offline; Razorpay refund not created.",
        code: "COD_OFFLINE",
      };
    }
    return {
      ok: false,
      error: "Cannot create Razorpay refund for COD payments.",
      code: "COD_NOT_SUPPORTED",
    };
  }

  if (!payment.providerPaymentId) {
    return { ok: false, error: "Payment has no provider payment id.", code: "MISSING_PROVIDER_PAYMENT" };
  }

  const balance = await computeRefundableBalance(payment.id);
  if (!balance.ok) {
    return { ok: false, error: balance.error, code: "NO_BALANCE" };
  }

  const amount = balance.amount;
  const amountPaise = amountToPaise(amount);

  let refundRow = await prisma.refund.create({
    data: {
      publicId: refundPublicId(),
      paymentId: payment.id,
      orderId: input.orderId,
      idempotencyKey,
      amount,
      currency: payment.currency,
      status: "REQUESTED",
      reason: input.reason?.slice(0, 500) ?? null,
      initiatedById: input.initiatedById ?? null,
    },
  });

  await auditCheckoutEvent({
    actorId: input.initiatedById,
    entityType: "Refund",
    entityId: refundRow.id,
    event: "refund_requested",
    metadata: { orderId: input.orderId, amount: amount.toFixed(2) },
  });

  const env = getRazorpayEnv();
  if ("ok" in env && env.ok === false) {
    await transitionRefundStatus(prisma, refundRow.id, "MANUAL_REVIEW");
    return { ok: false, error: env.error, code: "CONFIG" };
  }

  try {
    await transitionRefundStatus(prisma, refundRow.id, "PENDING");

    const client = createRazorpaySdk(env as Exclude<typeof env, { ok: false }>);
    const providerRefund = await razorpayPayments(client).refund(payment.providerPaymentId, {
      amount: amountPaise,
      speed: "normal",
      receipt: idempotencyKey.slice(0, 40),
      notes: {
        order_id: input.orderId,
        local_refund_id: refundRow.id,
      },
    });

    const providerRefundId = String(providerRefund.id ?? "").trim();
    if (!providerRefundId) {
      await transitionRefundStatus(prisma, refundRow.id, "MANUAL_REVIEW");
      return { ok: false, error: "Provider refund id missing.", code: "PROVIDER_ERROR" };
    }

    await transitionRefundStatus(prisma, refundRow.id, "PROCESSING", {
      providerRefundId,
    });

    refundRow = await prisma.refund.findUniqueOrThrow({ where: { id: refundRow.id } });

    await auditCheckoutEvent({
      actorId: input.initiatedById,
      entityType: "Refund",
      entityId: refundRow.id,
      event: "refund_submitted",
      metadata: {
        providerRefundId,
        providerStatus: providerRefund.status ?? null,
      },
    });

    return {
      ok: true,
      refundId: refundRow.id,
      publicId: refundRow.publicId,
      status: refundRow.status,
    };
  } catch (e) {
    const message = e instanceof Error ? e.message : "Refund initiation failed";
    try {
      await transitionRefundStatus(prisma, refundRow.id, "FAILED");
    } catch {
      await prisma.refund.update({
        where: { id: refundRow.id },
        data: { status: "FAILED", needsReview: true },
      });
    }
    await auditCheckoutEvent({
      actorId: input.initiatedById,
      entityType: "Refund",
      entityId: refundRow.id,
      event: "refund_initiation_failed",
      metadata: { error: message.slice(0, 200) },
    });
    return { ok: false, error: message, code: "PROVIDER_ERROR" };
  }
}

function mapProviderRefundStatus(
  providerStatus: string,
): RefundStatus | null {
  const s = providerStatus.toLowerCase();
  if (s === "processed") return "PROCESSED";
  if (s === "failed") return "FAILED";
  if (s === "pending") return "PROCESSING";
  return null;
}

/**
 * Apply Razorpay refund webhook payload (or reconcile). Sets PROCESSED only here.
 * Export for integration from `processRazorpayWebhook` or reconcile jobs.
 */
export async function processRefundWebhookEvent(input: {
  providerRefundId: string;
  providerPaymentId?: string | null;
  amountPaise?: number;
  currency?: string;
  providerStatus: string;
  source?: "webhook" | "reconcile";
}): Promise<{ ok: boolean; message: string }> {
  const providerRefundId = input.providerRefundId.trim();
  if (!providerRefundId) {
    return { ok: false, message: "Missing provider refund id" };
  }

  let refund = await prisma.refund.findUnique({ where: { providerRefundId } });
  if (!refund && input.providerPaymentId) {
    const payment = await prisma.payment.findFirst({
      where: { providerPaymentId: input.providerPaymentId },
    });
    if (payment) {
      refund = await prisma.refund.findFirst({
        where: {
          paymentId: payment.id,
          status: { in: ["REQUESTED", "PENDING", "PROCESSING", "MANUAL_REVIEW"] },
        },
        orderBy: { createdAt: "desc" },
      });
      if (refund && !refund.providerRefundId) {
        await prisma.refund.update({
          where: { id: refund.id },
          data: { providerRefundId },
        });
      }
    }
  }

  if (!refund) {
    return { ok: true, message: "Unknown refund preserved" };
  }

  if (refund.status === "PROCESSED") {
    return { ok: true, message: "Already processed" };
  }

  if (
    input.amountPaise != null &&
    Number.isFinite(input.amountPaise) &&
    amountToPaise(refund.amount) !== input.amountPaise
  ) {
    await prisma.refund.update({
      where: { id: refund.id },
      data: { needsReview: true, reconciliationStatus: "MISMATCH" },
    });
    await auditCheckoutEvent({
      entityType: "Refund",
      entityId: refund.id,
      event: "refund_amount_mismatch",
      metadata: { providerAmountPaise: input.amountPaise },
    });
    return { ok: false, message: "Refund amount mismatch" };
  }

  const mapped = mapProviderRefundStatus(input.providerStatus);
  if (!mapped) {
    return { ok: true, message: "Unhandled provider refund status" };
  }

  if (mapped === "PROCESSED") {
    await prisma.$transaction(async (db) => {
      await transitionRefundStatus(db, refund!.id, "PROCESSED", {
        providerRefundId,
        processedAt: new Date(),
      });

      const payment = await db.payment.findUniqueOrThrow({ where: { id: refund!.paymentId } });
      const allRefunds = await db.refund.findMany({
        where: {
          paymentId: payment.id,
          status: { in: ["PROCESSED", "PROCESSING", "PENDING"] },
        },
      });
      const processedSum = allRefunds
        .filter((r) => r.status === "PROCESSED" || r.id === refund!.id)
        .reduce((acc, r) => acc.add(r.amount), toDecimal(0));

      const fullyRefunded = roundMoney(processedSum).gte(roundMoney(payment.amount));
      await transitionPaymentStatus(db, {
        paymentId: payment.id,
        to: fullyRefunded ? "REFUNDED" : "PARTIALLY_REFUNDED",
      });
    });

    await auditCheckoutEvent({
      entityType: "Refund",
      entityId: refund.id,
      event: "refund_processed",
      metadata: { source: input.source ?? "webhook" },
    });
    return { ok: true, message: "Refund processed" };
  }

  if (mapped === "FAILED") {
    await transitionRefundStatus(prisma, refund.id, "FAILED");
    await prisma.refund.update({
      where: { id: refund.id },
      data: { needsReview: true },
    });
    return { ok: true, message: "Refund failed recorded" };
  }

  if (mapped === "PROCESSING" && refund.status !== "PROCESSING") {
    await transitionRefundStatus(prisma, refund.id, "PROCESSING", { providerRefundId });
  }

  return { ok: true, message: "Refund status updated" };
}

/** Reconcile in-flight refunds against Razorpay (background job stub target). */
export async function reconcilePendingRefunds(limit = 25): Promise<{
  checked: number;
  updated: number;
}> {
  const env = getRazorpayEnv();
  if ("ok" in env && env.ok === false) {
    return { checked: 0, updated: 0 };
  }

  const pending = await prisma.refund.findMany({
    where: {
      status: { in: ["PENDING", "PROCESSING"] },
      providerRefundId: { not: null },
    },
    take: limit,
    include: { payment: true },
  });

  const client = createRazorpaySdk(env as Exclude<typeof env, { ok: false }>);
  let updated = 0;

  for (const row of pending) {
    if (!row.providerRefundId || !row.payment.providerPaymentId) continue;
    try {
      const providerRefund = await razorpayPayments(client).fetchRefund(
        row.payment.providerPaymentId,
        row.providerRefundId,
      );

      const result = await processRefundWebhookEvent({
        providerRefundId: row.providerRefundId,
        providerPaymentId: row.payment.providerPaymentId,
        amountPaise: Number(providerRefund.amount ?? NaN),
        currency: String(providerRefund.currency ?? row.currency),
        providerStatus: String(providerRefund.status ?? "pending"),
        source: "reconcile",
      });
      if (result.ok && providerRefund.status === "processed") updated += 1;
    } catch {
      /* leave for next run */
    }
  }

  return { checked: pending.length, updated };
}

export function refundPayloadFingerprint(rawBody: string | Buffer): string {
  return createHash("sha256").update(rawBody).digest("hex");
}
