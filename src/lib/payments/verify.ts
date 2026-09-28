import "server-only";

import { prisma } from "@/lib/db/prisma";
import { getRazorpayEnv } from "@/lib/payments/razorpay-client";
import { verifyRazorpayPaymentSignature as verifySig } from "@/lib/payments/signatures";
import { amountToPaise } from "@/lib/checkout/money";
import {
  transitionOrderStatus,
  transitionPaymentStatus,
} from "@/lib/checkout/state-machines";
import { finalizeInventoryReservations } from "@/lib/checkout/inventory";
import { finalizeCouponReservation } from "@/lib/checkout/coupons";
import { markAttemptCompleted } from "@/lib/checkout/attempt";
import { writeAuditLog } from "@/lib/auth/audit";
import { runPostOrderConfirmedHooks } from "@/lib/fulfilment/post-confirm";

export function verifyRazorpayPaymentSignature(input: {
  orderId: string;
  paymentId: string;
  signature: string;
  secret?: string;
}): boolean {
  const env = getRazorpayEnv();
  const secret =
    input.secret ??
    ("ok" in env && env.ok === false ? "" : (env as { keySecret: string }).keySecret);
  return verifySig({
    orderId: input.orderId,
    paymentId: input.paymentId,
    signature: input.signature,
    secret,
  });
}

/**
 * Idempotent finalization after verified Razorpay capture.
 */
export async function finalizeCapturedPayment(input: {
  localPaymentId: string;
  providerOrderId: string;
  providerPaymentId: string;
  amountPaise?: number;
  currency?: string;
  source: "callback" | "webhook" | "reconcile";
}): Promise<{ ok: true; alreadyFinalized: boolean } | { ok: false; error: string }> {
  const result: { ok: true; alreadyFinalized: boolean } | { ok: false; error: string } =
    await prisma.$transaction(async (db) => {
    const payment = await db.payment.findUnique({
      where: { id: input.localPaymentId },
      include: { order: true, checkoutAttempt: true },
    });
    if (!payment) return { ok: false as const, error: "Payment not found." };
    if (payment.providerOrderId && payment.providerOrderId !== input.providerOrderId) {
      return { ok: false as const, error: "Provider order mismatch." };
    }
    if (
      payment.providerPaymentId &&
      payment.providerPaymentId !== input.providerPaymentId
    ) {
      return { ok: false as const, error: "Provider payment mismatch." };
    }

    if (input.amountPaise != null) {
      const expected = amountToPaise(payment.amount);
      if (expected !== input.amountPaise) {
        await db.payment.update({
          where: { id: payment.id },
          data: { needsReview: true, reconciliationStatus: "MISMATCH" },
        });
        return { ok: false as const, error: "Amount mismatch." };
      }
    }
    if (input.currency && input.currency.toUpperCase() !== payment.currency.toUpperCase()) {
      await db.payment.update({
        where: { id: payment.id },
        data: { needsReview: true, reconciliationStatus: "MISMATCH" },
      });
      return { ok: false as const, error: "Currency mismatch." };
    }

    if (payment.status === "CAPTURED" && payment.order.status === "CONFIRMED") {
      return { ok: true as const, alreadyFinalized: true };
    }

    await db.payment.update({
      where: { id: payment.id },
      data: {
        providerOrderId: input.providerOrderId,
        providerPaymentId: input.providerPaymentId,
        paidAt: payment.paidAt ?? new Date(),
        reconciliationStatus: "MATCHED",
        needsReview: false,
      },
    });

    if (payment.status !== "CAPTURED") {
      await transitionPaymentStatus(db, {
        paymentId: payment.id,
        to: "CAPTURED",
      });
    }

    if (payment.order.status === "PENDING_PAYMENT" || payment.order.status === "DRAFT") {
      if (payment.order.status === "DRAFT") {
        await transitionOrderStatus(db, {
          orderId: payment.orderId,
          to: "PENDING_PAYMENT",
          reason: `${input.source}_capture`,
          isCustomerVisible: false,
        });
      }
      await transitionOrderStatus(db, {
        orderId: payment.orderId,
        to: "PAID",
        reason: `${input.source}_captured`,
        isCustomerVisible: true,
      });
      await transitionOrderStatus(db, {
        orderId: payment.orderId,
        to: "CONFIRMED",
        reason: `${input.source}_confirmed`,
        isCustomerVisible: true,
      });
    } else if (payment.order.status === "PAID") {
      await transitionOrderStatus(db, {
        orderId: payment.orderId,
        to: "CONFIRMED",
        reason: `${input.source}_confirmed`,
        isCustomerVisible: true,
      });
    }

    const attempt = payment.checkoutAttempt;
    if (attempt) {
      await finalizeInventoryReservations(attempt.id, db);
      await finalizeCouponReservation({
        checkoutAttemptId: attempt.id,
        orderId: payment.orderId,
        userId: payment.order.userId,
        db,
      });
      await markAttemptCompleted(attempt.id, db);
      if (attempt.cartId) {
        await db.cart.updateMany({
          where: { id: attempt.cartId, status: "ACTIVE" },
          data: { status: "CONVERTED", sessionToken: null },
        });
      }
    } else if (payment.order.cartId) {
      await db.cart.updateMany({
        where: { id: payment.order.cartId, status: "ACTIVE" },
        data: { status: "CONVERTED", sessionToken: null },
      });
    }

    return { ok: true as const, alreadyFinalized: false };
  });

  if (result.ok && !result.alreadyFinalized) {
    await writeAuditLog({
      action: "UPDATE",
      entityType: "Payment",
      entityId: input.localPaymentId,
      metadata: {
        source: input.source,
        providerPaymentId: input.providerPaymentId,
      },
    });
    const payment = await prisma.payment.findUnique({
      where: { id: input.localPaymentId },
      select: { orderId: true, method: true },
    });
    if (payment) {
      await runPostOrderConfirmedHooks(payment.orderId, {
        cod: payment.method === "COD",
      });
    }
  }
  return result;
}

export async function verifyAndFinalizeBrowserCallback(input: {
  attemptPublicId: string;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}): Promise<{ ok: true; orderNumber: string } | { ok: false; error: string }> {
  const attempt = await prisma.checkoutAttempt.findUnique({
    where: { publicId: input.attemptPublicId },
    include: { payment: { include: { order: true } }, order: true },
  });
  if (!attempt?.payment) {
    return { ok: false, error: "Checkout attempt not found." };
  }
  if (attempt.payment.providerOrderId !== input.razorpayOrderId) {
    return { ok: false, error: "Provider order does not match this checkout." };
  }
  const valid = verifyRazorpayPaymentSignature({
    orderId: input.razorpayOrderId,
    paymentId: input.razorpayPaymentId,
    signature: input.razorpaySignature,
  });
  if (!valid) {
    await writeAuditLog({
      action: "UPDATE",
      entityType: "Payment",
      entityId: attempt.payment.id,
      metadata: { event: "signature_invalid" },
    });
    return { ok: false, error: "Payment signature verification failed." };
  }

  const finalized = await finalizeCapturedPayment({
    localPaymentId: attempt.payment.id,
    providerOrderId: input.razorpayOrderId,
    providerPaymentId: input.razorpayPaymentId,
    source: "callback",
  });
  if (!finalized.ok) return finalized;

  const order = attempt.order ?? attempt.payment.order;
  return { ok: true, orderNumber: order.orderNumber };
}
