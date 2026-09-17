import "server-only";

import type { OrderStatus, PaymentStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import {
  assertOrderTransition,
  assertPaymentTransition,
  canTransitionOrder,
  canTransitionPayment,
  ORDER_TRANSITIONS,
  PAYMENT_TRANSITIONS,
} from "@/lib/checkout/state-machine-rules";

export {
  assertOrderTransition,
  assertPaymentTransition,
  canTransitionOrder,
  canTransitionPayment,
  ORDER_TRANSITIONS,
  PAYMENT_TRANSITIONS,
};

type Db = Prisma.TransactionClient | typeof prisma;

export async function transitionOrderStatus(
  db: Db,
  input: {
    orderId: string;
    to: OrderStatus;
    changedByUserId?: string | null;
    reason?: string | null;
    isCustomerVisible?: boolean;
  },
): Promise<{ previousStatus: OrderStatus; newStatus: OrderStatus }> {
  const order = await db.order.findUniqueOrThrow({ where: { id: input.orderId } });
  if (order.status === input.to) {
    return { previousStatus: order.status, newStatus: order.status };
  }
  assertOrderTransition(order.status, input.to);

  await db.order.update({
    where: { id: order.id },
    data: {
      status: input.to,
      ...(input.to === "CANCELLED" ? { cancelledAt: new Date() } : {}),
      ...(input.to === "CONFIRMED" || input.to === "PAID"
        ? { placedAt: order.placedAt ?? new Date() }
        : {}),
    },
  });

  await db.orderStatusHistory.create({
    data: {
      orderId: order.id,
      previousStatus: order.status,
      newStatus: input.to,
      changedByUserId: input.changedByUserId ?? null,
      reason: input.reason?.slice(0, 500) ?? null,
      isCustomerVisible: input.isCustomerVisible ?? true,
    },
  });

  return { previousStatus: order.status, newStatus: input.to };
}

export async function transitionPaymentStatus(
  db: Db,
  input: {
    paymentId: string;
    to: PaymentStatus;
    failureCode?: string | null;
    failureMessage?: string | null;
    paidAt?: Date | null;
  },
): Promise<{ previousStatus: PaymentStatus; newStatus: PaymentStatus }> {
  const payment = await db.payment.findUniqueOrThrow({ where: { id: input.paymentId } });
  if (payment.status === input.to) {
    return { previousStatus: payment.status, newStatus: payment.status };
  }
  assertPaymentTransition(payment.status, input.to);

  await db.payment.update({
    where: { id: payment.id },
    data: {
      status: input.to,
      failureCode: input.failureCode ?? payment.failureCode,
      failureMessage: input.failureMessage ?? payment.failureMessage,
      paidAt:
        input.to === "CAPTURED"
          ? (input.paidAt ?? payment.paidAt ?? new Date())
          : payment.paidAt,
    },
  });

  return { previousStatus: payment.status, newStatus: input.to };
}
