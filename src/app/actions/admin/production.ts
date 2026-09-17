"use server";

import { revalidatePath } from "next/cache";
import type { ProductionStatus, QcResult } from "@prisma/client";
import { requirePermission } from "@/lib/auth/authorize";
import { PERMISSIONS } from "@/lib/auth/types";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { transitionProductionJob } from "@/lib/production/jobs";

function requireReason(formData: FormData, field = "reason"): string | null {
  const reason = String(formData.get(field) ?? "").trim();
  return reason || null;
}

export async function assignProductionJobAction(formData: FormData): Promise<void> {
  await requirePermission(PERMISSIONS.PRODUCTION_ASSIGN);
  const jobId = String(formData.get("jobId") ?? "").trim();
  const assignedToId = String(formData.get("assignedToId") ?? "").trim() || null;
  if (!jobId) return;
  const session = await getSession();
  const job = await prisma.productionJob.findUniqueOrThrow({ where: { id: jobId } });
  if (job.status === "PENDING") {
    await transitionProductionJob({
      jobId,
      to: "IN_PRODUCTION",
      assignedToId,
      actorId: session?.userId,
      reason: requireReason(formData) ?? "Assigned",
    });
  } else {
    await prisma.productionJob.update({
      where: { id: jobId },
      data: {
        assignedToId,
      },
    });
  }
  revalidatePath("/dashadmin/production");
  revalidatePath("/dashadmin/production/jobs");
}

export async function updateProductionJobStatusAction(formData: FormData): Promise<void> {
  await requirePermission(PERMISSIONS.PRODUCTION_UPDATE);
  const jobId = String(formData.get("jobId") ?? "").trim();
  const to = String(formData.get("status") ?? "").trim() as ProductionStatus;
  if (!jobId || !to) return;
  const session = await getSession();
  await transitionProductionJob({
    jobId,
    to,
    actorId: session?.userId,
    reason: requireReason(formData),
    internalNotes: String(formData.get("internalNotes") ?? "").trim() || null,
  });
  revalidatePath("/dashadmin/production/jobs");
  revalidatePath(`/dashadmin/production/jobs/${String(formData.get("publicId") ?? "")}`);
}

export async function productionQualityCheckAction(formData: FormData): Promise<void> {
  await requirePermission(PERMISSIONS.PRODUCTION_QUALITY_CHECK);
  const jobId = String(formData.get("jobId") ?? "").trim();
  const qcResult = String(formData.get("qcResult") ?? "PASSED").trim() as QcResult;
  const to = String(formData.get("status") ?? "READY_TO_PACK").trim() as ProductionStatus;
  if (!jobId) return;
  const session = await getSession();
  await transitionProductionJob({
    jobId,
    to,
    qcResult,
    qcNotes: String(formData.get("qcNotes") ?? "").trim() || null,
    actorId: session?.userId,
    reason: requireReason(formData) ?? "QC",
  });
  revalidatePath("/dashadmin/production/quality-check");
  revalidatePath("/dashadmin/production/jobs");
}

export async function completeProductionJobAction(formData: FormData): Promise<void> {
  await requirePermission(PERMISSIONS.PRODUCTION_COMPLETE);
  const jobId = String(formData.get("jobId") ?? "").trim();
  if (!jobId) return;
  const session = await getSession();
  await transitionProductionJob({
    jobId,
    to: "COMPLETED",
    qcResult: "PASSED",
    actorId: session?.userId,
    reason: requireReason(formData) ?? "Completed",
  });
  revalidatePath("/dashadmin/production/jobs");
}
