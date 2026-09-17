"use server";

import { revalidatePath } from "next/cache";
import { requirePermission } from "@/lib/auth/authorize";
import { PERMISSIONS } from "@/lib/auth/types";
import { getSession } from "@/lib/auth/session";
import { initiateFullRefund, reconcilePendingRefunds } from "@/lib/payments/refunds";

export async function initiateRefundAction(formData: FormData): Promise<void> {
  await requirePermission(PERMISSIONS.REFUND_MANAGE);
  const orderId = String(formData.get("orderId") ?? "").trim();
  const reason = String(formData.get("reason") ?? "").trim();
  const confirm = String(formData.get("confirm") ?? "").trim().toLowerCase();
  if (!orderId || confirm !== "yes") return;
  const session = await getSession();
  const idempotencyKey = String(formData.get("idempotencyKey") ?? "").trim() || `admin:${orderId}:${Date.now()}`;
  await initiateFullRefund({
    orderId,
    reason: reason || "Admin refund",
    initiatedById: session?.userId,
    idempotencyKey: idempotencyKey.slice(0, 80),
    allowCodOffline: true,
  });
  revalidatePath("/dashadmin/refunds");
}

export async function reconcileRefundsAction(): Promise<void> {
  await requirePermission(PERMISSIONS.REFUND_RECONCILE);
  await reconcilePendingRefunds();
  revalidatePath("/dashadmin/refunds");
}
