"use server";

import { revalidatePath } from "next/cache";
import { requirePermission } from "@/lib/auth/authorize";
import { PERMISSIONS } from "@/lib/auth/types";
import { getSession } from "@/lib/auth/session";
import { retryNotification } from "@/lib/notifications/outbox";
import { runNotificationOutboxJob } from "@/lib/jobs/runner";

export async function retryNotificationAction(formData: FormData): Promise<void> {
  await requirePermission(PERMISSIONS.NOTIFICATION_RETRY);
  const outboxId = String(formData.get("outboxId") ?? "").trim();
  if (!outboxId) return;
  const session = await getSession();
  await retryNotification(outboxId, session!.userId);
  revalidatePath("/dashadmin/notifications");
  revalidatePath(`/dashadmin/notifications/${String(formData.get("publicId") ?? "")}`);
}

export async function processNotificationsAction(): Promise<void> {
  await requirePermission(PERMISSIONS.NOTIFICATION_RETRY);
  await runNotificationOutboxJob({ limit: 50 });
  revalidatePath("/dashadmin/notifications");
}
