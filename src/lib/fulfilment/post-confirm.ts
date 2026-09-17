import "server-only";

import { prisma } from "@/lib/db/prisma";
import { ensureProductionJobsForOrder } from "@/lib/production/jobs";
import { enqueueNotification } from "@/lib/notifications/outbox";

/** Idempotent hooks after order reaches CONFIRMED (online capture or COD). */
export async function runPostOrderConfirmedHooks(
  orderId: string,
  opts: { cod?: boolean },
): Promise<void> {
  await ensureProductionJobsForOrder(orderId);

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    select: { orderNumber: true },
  });
  if (!order) return;

  const payload = { orderNumber: order.orderNumber };

  await enqueueNotification({
    templateCode: "order_confirmation",
    dedupeKey: `order_confirm:${orderId}`,
    orderId,
    channel: "EMAIL",
    recipientMasked: "customer",
    payload,
  });

  if (opts.cod) {
    await enqueueNotification({
      templateCode: "cod_confirmation",
      dedupeKey: `cod_confirm:${orderId}`,
      orderId,
      channel: "EMAIL",
      recipientMasked: "customer",
      payload,
    });
  } else {
    await enqueueNotification({
      templateCode: "payment_confirmation",
      dedupeKey: `pay_confirm:${orderId}`,
      orderId,
      channel: "EMAIL",
      recipientMasked: "customer",
      payload,
    });
  }
}
