import "server-only";

import { createHash, randomBytes } from "crypto";
import type { NotificationChannel, Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { canTransitionNotification } from "@/lib/fulfilment/state-machine-rules";
import { getNotificationSender } from "@/lib/notifications/sender";
import { renderNotificationTemplate } from "@/lib/notifications/template-render";

type Db = Prisma.TransactionClient | typeof prisma;

function publicId(): string {
  return `ntf_${randomBytes(10).toString("hex")}`;
}

export async function enqueueNotification(input: {
  templateCode: string;
  dedupeKey: string;
  orderId?: string | null;
  channel?: NotificationChannel;
  recipientMasked: string;
  payload: Record<string, unknown>;
  db?: Db;
}): Promise<{ id: string; created: boolean }> {
  const db = input.db ?? prisma;
  const existing = await db.notificationOutbox.findUnique({
    where: { dedupeKey: input.dedupeKey },
  });
  if (existing) {
    return { id: existing.id, created: false };
  }

  const template = await db.notificationTemplate.findUnique({
    where: { code: input.templateCode },
  });

  try {
    const row = await db.notificationOutbox.create({
      data: {
        publicId: publicId(),
        dedupeKey: input.dedupeKey.slice(0, 160),
        orderId: input.orderId ?? null,
        templateId: template?.id ?? null,
        templateCode: input.templateCode,
        channel: input.channel ?? template?.channel ?? "EMAIL",
        recipientMasked: input.recipientMasked.slice(0, 120),
        payload: input.payload as Prisma.InputJsonValue,
        status: "PENDING",
        nextAttemptAt: new Date(),
      },
    });
    return { id: row.id, created: true };
  } catch (err) {
    const again = await db.notificationOutbox.findUnique({
      where: { dedupeKey: input.dedupeKey },
    });
    if (again) return { id: again.id, created: false };
    throw err;
  }
}

export { renderNotificationTemplate } from "@/lib/notifications/template-render";

export async function processNotificationOutbox(opts?: {
  limit?: number;
  dryRun?: boolean;
}): Promise<{ processed: number; sent: number; failed: number }> {
  const limit = opts?.limit ?? 50;
  const now = new Date();
  const pending = await prisma.notificationOutbox.findMany({
    where: {
      status: { in: ["PENDING", "FAILED"] },
      OR: [{ nextAttemptAt: null }, { nextAttemptAt: { lte: now } }],
    },
    orderBy: { createdAt: "asc" },
    take: limit,
  });

  let sent = 0;
  let failed = 0;
  const sender = getNotificationSender();

  for (const row of pending) {
    if (opts?.dryRun) continue;
    if (!canTransitionNotification(row.status, "PROCESSING") && row.status !== "FAILED") {
      continue;
    }

    await prisma.notificationOutbox.update({
      where: { id: row.id },
      data: { status: "PROCESSING", attemptCount: { increment: 1 } },
    });

    try {
      const template = row.templateId
        ? await prisma.notificationTemplate.findUnique({ where: { id: row.templateId } })
        : await prisma.notificationTemplate.findUnique({ where: { code: row.templateCode } });

      const payload = (row.payload ?? {}) as Record<string, unknown>;
      const subject = template?.subject
        ? renderNotificationTemplate(template.subject, payload)
        : `Update: ${row.templateCode}`;
      const body = template
        ? renderNotificationTemplate(template.bodyText, payload)
        : `Event ${row.templateCode}`;

      await sender.send({
        channel: row.channel,
        subject,
        body,
        templateCode: row.templateCode,
        recipientMasked: row.recipientMasked,
      });

      await prisma.notificationOutbox.update({
        where: { id: row.id },
        data: { status: "SENT", sentAt: new Date(), lastError: null },
      });
      sent += 1;
    } catch (err) {
      const attempt = row.attemptCount + 1;
      const dead = attempt >= 5;
      await prisma.notificationOutbox.update({
        where: { id: row.id },
        data: {
          status: dead ? "DEAD_LETTER" : "FAILED",
          lastError: (err instanceof Error ? err.message : "send failed").slice(0, 500),
          nextAttemptAt: dead
            ? null
            : new Date(Date.now() + Math.min(3600_000, 30_000 * 2 ** attempt)),
        },
      });
      failed += 1;
    }
  }

  return { processed: pending.length, sent, failed };
}

export async function retryNotification(
  outboxId: string,
  actorId: string,
): Promise<void> {
  const row = await prisma.notificationOutbox.findUniqueOrThrow({
    where: { id: outboxId },
  });
  if (row.status === "SENT") {
    throw new Error("Cannot retry an already-sent notification");
  }
  if (!canTransitionNotification(row.status, "PENDING") && row.status !== "DEAD_LETTER") {
    if (row.status !== "FAILED") {
      throw new Error(`Cannot retry notification in status ${row.status}`);
    }
  }
  await prisma.notificationOutbox.update({
    where: { id: row.id },
    data: {
      status: "PENDING",
      nextAttemptAt: new Date(),
      retriedById: actorId,
      lastError: null,
    },
  });
}

export function hashPayload(payload: unknown): string {
  return createHash("sha256").update(JSON.stringify(payload)).digest("hex");
}
