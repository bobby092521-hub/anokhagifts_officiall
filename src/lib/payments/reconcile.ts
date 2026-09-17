import "server-only";

import { prisma } from "@/lib/db/prisma";
import { getRazorpayEnv, createRazorpaySdk } from "@/lib/payments/razorpay-client";
import { finalizeCapturedPayment } from "@/lib/payments/verify";
import { amountToPaise } from "@/lib/checkout/money";
import { writeAuditLog } from "@/lib/auth/audit";

export async function reconcilePaymentByPublicId(publicId: string): Promise<{
  ok: boolean;
  status: string;
  message: string;
}> {
  const payment = await prisma.payment.findUnique({
    where: { publicId },
    include: { order: true, checkoutAttempt: true },
  });
  if (!payment) {
    return { ok: false, status: "NOT_FOUND", message: "Payment not found." };
  }

  if (payment.method === "COD") {
    await prisma.payment.update({
      where: { id: payment.id },
      data: { reconciliationStatus: "MATCHED", needsReview: false },
    });
    return {
      ok: true,
      status: "COD_PENDING",
      message: "COD payments remain unpaid until collection (Phase 7).",
    };
  }

  if (!payment.providerOrderId) {
    await prisma.payment.update({
      where: { id: payment.id },
      data: { reconciliationStatus: "NEEDS_REVIEW", needsReview: true },
    });
    return {
      ok: false,
      status: "MISSING_PROVIDER_ORDER",
      message: "Local payment has no provider order id.",
    };
  }

  const env = getRazorpayEnv();
  if ("ok" in env && env.ok === false) {
    return { ok: false, status: "CONFIG", message: env.error };
  }

  try {
    const client = createRazorpaySdk(env as Exclude<typeof env, { ok: false }>);
    const providerOrder = (await Promise.race([
      client.orders.fetch(payment.providerOrderId),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error("Razorpay timeout")), 8000),
      ),
    ])) as { amount?: number; currency?: string; status?: string };

    const localPaise = amountToPaise(payment.amount);
    const providerAmount = Number(providerOrder.amount ?? NaN);
    const providerCurrency = String(providerOrder.currency ?? "").toUpperCase();

    if (
      Number.isFinite(providerAmount) &&
      (providerAmount !== localPaise ||
        (providerCurrency && providerCurrency !== payment.currency.toUpperCase()))
    ) {
      await prisma.payment.update({
        where: { id: payment.id },
        data: { reconciliationStatus: "MISMATCH", needsReview: true },
      });
      await writeAuditLog({
        action: "OTHER",
        entityType: "Payment",
        entityId: payment.id,
        metadata: { event: "reconcile_mismatch", providerAmount, localPaise },
      });
      return {
        ok: false,
        status: "MISMATCH",
        message: "Provider amount/currency does not match local payment.",
      };
    }

    if (providerOrder.status === "paid" && payment.status !== "CAPTURED") {
      if (payment.providerPaymentId) {
        const finalized = await finalizeCapturedPayment({
          localPaymentId: payment.id,
          providerOrderId: payment.providerOrderId,
          providerPaymentId: payment.providerPaymentId,
          amountPaise: localPaise,
          currency: payment.currency,
          source: "reconcile",
        });
        if (!finalized.ok) {
          await prisma.payment.update({
            where: { id: payment.id },
            data: { reconciliationStatus: "NEEDS_REVIEW", needsReview: true },
          });
          return { ok: false, status: "FINALIZE_FAILED", message: finalized.error };
        }
      } else {
        await prisma.payment.update({
          where: { id: payment.id },
          data: { reconciliationStatus: "NEEDS_REVIEW", needsReview: true },
        });
        return {
          ok: false,
          status: "NEEDS_REVIEW",
          message: "Provider order paid but local payment id missing.",
        };
      }
    }

    if (payment.status === "CAPTURED" && providerOrder.status !== "paid") {
      await prisma.payment.update({
        where: { id: payment.id },
        data: { reconciliationStatus: "NEEDS_REVIEW", needsReview: true },
      });
      return {
        ok: false,
        status: "NEEDS_REVIEW",
        message: "Local captured without confirmed provider paid status.",
      };
    }

    await prisma.payment.update({
      where: { id: payment.id },
      data: { reconciliationStatus: "MATCHED", needsReview: false },
    });
    await writeAuditLog({
      action: "OTHER",
      entityType: "Payment",
      entityId: payment.id,
      metadata: { event: "reconcile_matched" },
    });
    return { ok: true, status: "MATCHED", message: "Payment reconciled." };
  } catch (e) {
    const message = e instanceof Error ? e.message : "Reconcile failed";
    await prisma.payment.update({
      where: { id: payment.id },
      data: { reconciliationStatus: "PENDING", needsReview: true },
    });
    return { ok: false, status: "ERROR", message };
  }
}
