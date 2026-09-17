import "server-only";

import { createHash } from "node:crypto";
import { prisma } from "@/lib/db/prisma";
import { getRazorpayEnv } from "@/lib/payments/razorpay-client";
import { verifyRazorpayWebhookSignature } from "@/lib/payments/signatures";
import { finalizeCapturedPayment } from "@/lib/payments/verify";
import {
  transitionOrderStatus,
  transitionPaymentStatus,
} from "@/lib/checkout/state-machines";
import { releaseInventoryReservations } from "@/lib/checkout/inventory";
import { releaseCouponReservation } from "@/lib/checkout/coupons";
import { markAttemptFailed } from "@/lib/checkout/attempt";
import { writeAuditLog } from "@/lib/auth/audit";
import { processRefundWebhookEvent } from "@/lib/payments/refunds";

export function verifyWebhookSignature(
  rawBody: string | Buffer,
  signature: string | null,
  secret?: string,
): boolean {
  const env = getRazorpayEnv();
  const whSecret =
    secret ??
    ("ok" in env && env.ok === false ? "" : (env as { webhookSecret: string }).webhookSecret);
  return verifyRazorpayWebhookSignature(rawBody, signature, whSecret);
}

function payloadHash(rawBody: string | Buffer): string {
  return createHash("sha256").update(rawBody).digest("hex");
}

export async function processRazorpayWebhook(input: {
  rawBody: string | Buffer;
  signature: string | null;
}): Promise<{ status: number; body: { ok: boolean; message: string } }> {
  if (!verifyWebhookSignature(input.rawBody, input.signature)) {
    await writeAuditLog({
      action: "UPDATE",
      entityType: "PaymentWebhookEvent",
      metadata: { event: "signature_rejected" },
    });
    return { status: 401, body: { ok: false, message: "Invalid signature" } };
  }

  let payload: {
    event?: string;
    id?: string;
    payload?: {
      payment?: { entity?: Record<string, unknown> };
      order?: { entity?: Record<string, unknown> };
      refund?: { entity?: Record<string, unknown> };
    };
  };
  try {
    payload = JSON.parse(
      typeof input.rawBody === "string" ? input.rawBody : input.rawBody.toString("utf8"),
    ) as typeof payload;
  } catch {
    return { status: 400, body: { ok: false, message: "Invalid JSON" } };
  }

  const providerEventId = String(payload.id ?? "").trim();
  const eventType = String(payload.event ?? "unknown");
  if (!providerEventId) {
    return { status: 400, body: { ok: false, message: "Missing event id" } };
  }

  const existing = await prisma.paymentWebhookEvent.findUnique({
    where: { providerEventId },
  });
  if (existing?.processStatus === "PROCESSED") {
    return { status: 200, body: { ok: true, message: "Already processed" } };
  }

  const eventRow =
    existing ??
    (await prisma.paymentWebhookEvent.create({
      data: {
        providerEventId,
        eventType,
        payloadHash: payloadHash(input.rawBody),
        processStatus: "RECEIVED",
      },
    }));

  try {
    const paymentEntity = payload.payload?.payment?.entity;
    const orderEntity = payload.payload?.order?.entity;

    if (eventType === "payment.captured" || eventType === "order.paid") {
      const providerPaymentId = String(paymentEntity?.id ?? "");
      const providerOrderId = String(
        paymentEntity?.order_id ?? orderEntity?.id ?? "",
      );
      const amountPaise = Number(paymentEntity?.amount ?? orderEntity?.amount);
      const currency = String(paymentEntity?.currency ?? orderEntity?.currency ?? "INR");

      if (!providerOrderId) {
        await prisma.paymentWebhookEvent.update({
          where: { id: eventRow.id },
          data: {
            processStatus: "IGNORED",
            errorSummary: "Missing provider order id",
            processedAt: new Date(),
          },
        });
        return { status: 200, body: { ok: true, message: "Ignored" } };
      }

      const local = await prisma.payment.findFirst({
        where: { providerOrderId },
      });
      if (!local) {
        await prisma.paymentWebhookEvent.update({
          where: { id: eventRow.id },
          data: {
            processStatus: "IGNORED",
            errorSummary: "Unknown provider order",
            processedAt: new Date(),
          },
        });
        return { status: 200, body: { ok: true, message: "Unknown order preserved" } };
      }

      if (providerPaymentId) {
        const result = await finalizeCapturedPayment({
          localPaymentId: local.id,
          providerOrderId,
          providerPaymentId,
          amountPaise: Number.isFinite(amountPaise) ? amountPaise : undefined,
          currency,
          source: "webhook",
        });
        if (!result.ok) {
          await prisma.paymentWebhookEvent.update({
            where: { id: eventRow.id },
            data: {
              processStatus: "FAILED",
              errorSummary: result.error.slice(0, 500),
              processedAt: new Date(),
            },
          });
          return { status: 200, body: { ok: false, message: result.error } };
        }
      }
    } else if (eventType === "refund.processed" || eventType === "refund.failed") {
      const refundEntity = payload.payload?.refund?.entity;
      const providerRefundId = String(refundEntity?.id ?? "");
      const providerPaymentId = String(refundEntity?.payment_id ?? "");
      const amountPaise = Number(refundEntity?.amount ?? NaN);
      const providerStatus =
        eventType === "refund.failed" ? "failed" : String(refundEntity?.status ?? "processed");

      if (!providerRefundId) {
        await prisma.paymentWebhookEvent.update({
          where: { id: eventRow.id },
          data: {
            processStatus: "IGNORED",
            errorSummary: "Missing refund id",
            processedAt: new Date(),
          },
        });
        return { status: 200, body: { ok: true, message: "Ignored" } };
      }

      const refundResult = await processRefundWebhookEvent({
        providerRefundId,
        providerPaymentId: providerPaymentId || null,
        amountPaise: Number.isFinite(amountPaise) ? amountPaise : undefined,
        currency: String(refundEntity?.currency ?? "INR"),
        providerStatus,
        source: "webhook",
      });

      if (!refundResult.ok) {
        await prisma.paymentWebhookEvent.update({
          where: { id: eventRow.id },
          data: {
            processStatus: "FAILED",
            errorSummary: refundResult.message.slice(0, 500),
            processedAt: new Date(),
          },
        });
        return { status: 200, body: { ok: false, message: refundResult.message } };
      }
    } else if (eventType === "payment.failed") {
      const providerOrderId = String(paymentEntity?.order_id ?? "");
      const local = providerOrderId
        ? await prisma.payment.findFirst({
            where: { providerOrderId },
            include: { checkoutAttempt: true, order: true },
          })
        : null;
      if (local && local.status !== "CAPTURED") {
        await prisma.$transaction(async (db) => {
          await transitionPaymentStatus(db, {
            paymentId: local.id,
            to: "FAILED",
          });
          if (
            local.order.status === "PENDING_PAYMENT" ||
            local.order.status === "DRAFT"
          ) {
            await transitionOrderStatus(db, {
              orderId: local.orderId,
              to: "PAYMENT_FAILED",
              reason: "webhook_payment_failed",
              isCustomerVisible: true,
            });
          }
          if (local.checkoutAttempt) {
            await releaseInventoryReservations(local.checkoutAttempt.id, db);
            await releaseCouponReservation(local.checkoutAttempt.id, db);
            await markAttemptFailed(local.checkoutAttempt.id, db);
          }
        });
      }
    } else {
      await prisma.paymentWebhookEvent.update({
        where: { id: eventRow.id },
        data: {
          processStatus: "IGNORED",
          errorSummary: `Unhandled event ${eventType}`.slice(0, 500),
          processedAt: new Date(),
        },
      });
      return { status: 200, body: { ok: true, message: "Unhandled preserved" } };
    }

    await prisma.paymentWebhookEvent.update({
      where: { id: eventRow.id },
      data: { processStatus: "PROCESSED", processedAt: new Date(), errorSummary: null },
    });
    await writeAuditLog({
      action: "UPDATE",
      entityType: "PaymentWebhookEvent",
      entityId: eventRow.id,
      metadata: { eventType, providerEventId },
    });
    return { status: 200, body: { ok: true, message: "Processed" } };
  } catch (e) {
    const message = e instanceof Error ? e.message : "Webhook processing failed";
    await prisma.paymentWebhookEvent.update({
      where: { id: eventRow.id },
      data: {
        processStatus: "FAILED",
        errorSummary: message.slice(0, 500),
        processedAt: new Date(),
      },
    });
    return { status: 500, body: { ok: false, message: "Processing error" } };
  }
}
