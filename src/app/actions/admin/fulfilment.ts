"use server";

import { revalidatePath } from "next/cache";
import { requirePermission } from "@/lib/auth/authorize";
import { PERMISSIONS } from "@/lib/auth/types";
import { getSession } from "@/lib/auth/session";
import { requestCancellation, approveCancellation } from "@/lib/fulfilment/cancellation";
import {
  assignAwb,
  cancelShipmentById,
  createShipmentForOrder,
  generateLabel,
  generateManifest,
  schedulePickup,
} from "@/lib/shipping/shipments";
import { generateTaxInvoice } from "@/lib/invoices/tax-invoice";
import { runShipmentReconcileJob } from "@/lib/jobs/runner";

function confirmField(formData: FormData): boolean {
  return String(formData.get("confirm") ?? "").trim().toLowerCase() === "yes";
}

export async function createShipmentAction(formData: FormData): Promise<void> {
  await requirePermission(PERMISSIONS.SHIPMENT_CREATE);
  if (!confirmField(formData)) return;
  const orderId = String(formData.get("orderId") ?? "").trim();
  if (!orderId) return;
  const session = await getSession();
  await createShipmentForOrder({
    orderId,
    actorId: session!.userId,
    reason: String(formData.get("reason") ?? "").trim() || undefined,
  });
  revalidatePath("/dashadmin/fulfilment/shipments");
  revalidatePath("/dashadmin/fulfilment/orders");
}

export async function assignAwbAction(formData: FormData): Promise<void> {
  await requirePermission(PERMISSIONS.SHIPMENT_ASSIGN_AWB);
  if (!confirmField(formData)) return;
  const shipmentId = String(formData.get("shipmentId") ?? "").trim();
  const courierId = String(formData.get("courierId") ?? "").trim();
  if (!shipmentId || !courierId) return;
  const session = await getSession();
  await assignAwb({ shipmentId, courierId, actorId: session!.userId });
  revalidatePath("/dashadmin/fulfilment/shipments");
}

export async function generateLabelAction(formData: FormData): Promise<void> {
  await requirePermission(PERMISSIONS.SHIPMENT_GENERATE_LABEL);
  if (!confirmField(formData)) return;
  const shipmentId = String(formData.get("shipmentId") ?? "").trim();
  if (!shipmentId) return;
  const session = await getSession();
  await generateLabel({ shipmentId, actorId: session!.userId });
  revalidatePath("/dashadmin/fulfilment/shipments");
}

export async function generateManifestAction(formData: FormData): Promise<void> {
  await requirePermission(PERMISSIONS.SHIPMENT_GENERATE_MANIFEST);
  if (!confirmField(formData)) return;
  const shipmentId = String(formData.get("shipmentId") ?? "").trim();
  if (!shipmentId) return;
  const session = await getSession();
  await generateManifest({ shipmentId, actorId: session!.userId });
  revalidatePath("/dashadmin/fulfilment/shipments");
}

export async function schedulePickupAction(formData: FormData): Promise<void> {
  await requirePermission(PERMISSIONS.SHIPMENT_SCHEDULE_PICKUP);
  if (!confirmField(formData)) return;
  const shipmentId = String(formData.get("shipmentId") ?? "").trim();
  const pickupDate = String(formData.get("pickupDate") ?? "").trim();
  if (!shipmentId || !pickupDate) return;
  const session = await getSession();
  await schedulePickup({ shipmentId, pickupDate, actorId: session!.userId });
  revalidatePath("/dashadmin/fulfilment/pickups");
}

export async function cancelShipmentAction(formData: FormData): Promise<void> {
  await requirePermission(PERMISSIONS.SHIPMENT_CANCEL);
  if (!confirmField(formData)) return;
  const shipmentId = String(formData.get("shipmentId") ?? "").trim();
  const reason = String(formData.get("reason") ?? "").trim();
  if (!shipmentId || !reason) return;
  const session = await getSession();
  await cancelShipmentById({ shipmentId, actorId: session!.userId, reason });
  revalidatePath("/dashadmin/fulfilment/shipments");
}

export async function reconcileShipmentsAction(): Promise<void> {
  await requirePermission(PERMISSIONS.SHIPMENT_RECONCILE);
  await runShipmentReconcileJob();
  revalidatePath("/dashadmin/fulfilment");
}

export async function requestOrderCancellationAction(formData: FormData): Promise<void> {
  await requirePermission(PERMISSIONS.ORDER_CANCEL);
  const orderId = String(formData.get("orderId") ?? "").trim();
  const reason = String(formData.get("reason") ?? "").trim();
  if (!orderId || !reason) return;
  const session = await getSession();
  await requestCancellation({
    orderId,
    reason,
    requestedById: session!.userId,
    actorKind: "admin",
    idempotencyKey: `admin_cancel:${orderId}:${Date.now()}`,
    autoApproveAdmin: true,
  });
  revalidatePath("/dashadmin/fulfilment/orders");
}

export async function approveCancellationAction(formData: FormData): Promise<void> {
  await requirePermission(PERMISSIONS.ORDER_CANCEL);
  const cancellationId = String(formData.get("cancellationId") ?? "").trim();
  if (!cancellationId) return;
  const session = await getSession();
  await approveCancellation({
    cancellationId,
    reviewedById: session!.userId,
    allowPackedPersonalizedRestore: true,
  });
  revalidatePath("/dashadmin/fulfilment/orders");
}

export async function generateInvoiceAction(formData: FormData): Promise<void> {
  await requirePermission(PERMISSIONS.INVOICE_GENERATE);
  const orderId = String(formData.get("orderId") ?? "").trim();
  if (!orderId) return;
  const session = await getSession();
  await generateTaxInvoice(orderId, session?.userId);
  revalidatePath("/dashadmin/fulfilment/orders");
}
