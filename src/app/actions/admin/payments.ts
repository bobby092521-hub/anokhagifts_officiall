"use server";

import { revalidatePath } from "next/cache";
import { requirePermission } from "@/lib/auth/authorize";
import { PERMISSIONS } from "@/lib/auth/types";
import { reconcilePaymentByPublicId } from "@/lib/payments/reconcile";
import { auditCheckoutEvent } from "@/lib/checkout/audit";
import { getSession } from "@/lib/auth/session";

export async function reconcilePaymentAction(formData: FormData): Promise<void> {
  await requirePermission(PERMISSIONS.PAYMENT_RECONCILE);
  const publicId = String(formData.get("publicId") ?? "").trim();
  if (!publicId) return;
  const result = await reconcilePaymentByPublicId(publicId);
  const session = await getSession();
  await auditCheckoutEvent({
    actorId: session?.userId,
    entityType: "Payment",
    entityId: publicId,
    event: "reconciliation_performed",
    metadata: { status: result.status, message: result.message },
  });
  revalidatePath("/dashadmin/payments/reconciliation");
  revalidatePath("/dashadmin/payments");
}
