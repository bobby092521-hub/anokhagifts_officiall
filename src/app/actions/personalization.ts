"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db/prisma";
import { resolveCartIdentity } from "@/lib/cart/context";
import { hashPersonalizationData } from "@/lib/cart/fingerprint";
import { TEMP_UPLOAD_MAX_AGE_HOURS, PREVIEW_APPROVAL_ACK_VERSION } from "@/lib/cart/config";
import { getPersonalizationStorage } from "@/lib/media/storage";
import { identityOwnsPersonalizationResource } from "@/lib/personalization/access";
import { generatePersonalizationPreviewFile } from "@/lib/personalization/preview";
import { getPublishedTemplateForProduct } from "@/lib/personalization/template";
import { generatePreviewSchema, parsePersonalizationJson } from "@/lib/validation/cart";

export type PersonalizationActionState = {
  error?: string;
  ok?: boolean;
  message?: string;
  uploadPublicId?: string;
  uploadFieldCode?: string;
  previewPublicId?: string;
  previewUrl?: string;
};

function uploadExpiry(): Date {
  return new Date(Date.now() + TEMP_UPLOAD_MAX_AGE_HOURS * 60 * 60 * 1000);
}

export async function uploadPersonalizationImageAction(
  _prev: PersonalizationActionState,
  formData: FormData,
): Promise<PersonalizationActionState> {
  const identity = await resolveCartIdentity();

  const fieldCode = String(formData.get("fieldCode") ?? "customerPhotos").slice(0, 80);
  const file = formData.get("file");
  if (!fieldCode) return { error: "Missing field." };
  if (!(file instanceof File) || file.size === 0) {
    return { error: "Choose an image to upload." };
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  try {
    const stored = await getPersonalizationStorage().save({
      buffer,
      mimeType: file.type,
      originalName: file.name,
    });
    const publicId = randomBytes(16).toString("hex");
    await prisma.personalizationUpload.create({
      data: {
        publicId,
        userId: identity.kind === "customer" ? identity.userId : null,
        guestTokenHash: identity.kind === "guest" ? identity.tokenHash : null,
        storageKey: stored.key,
        mimeType: stored.mimeType,
        byteSize: stored.sizeBytes,
        status: "READY",
        fieldCode,
        expiresAt: uploadExpiry(),
      },
    });
    return {
      ok: true,
      uploadPublicId: publicId,
      uploadFieldCode: fieldCode,
      message: "Image uploaded.",
    };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Upload failed.",
    };
  }
}

export async function generatePersonalizationPreviewAction(
  _prev: PersonalizationActionState,
  formData: FormData,
): Promise<PersonalizationActionState> {
  const parsed = generatePreviewSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid preview request." };
  }

  let personalization: Record<string, unknown>;
  try {
    personalization = parsePersonalizationJson(parsed.data.personalizationJson);
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Invalid personalization." };
  }

  const template = await getPublishedTemplateForProduct(
    parsed.data.productId,
    parsed.data.variantId,
  );
  if (!template || template.id !== parsed.data.templateId) {
    return { error: "Personalization template is not available." };
  }

  const labelLines: string[] = [];
  for (const field of template.fields) {
    const raw = personalization[field.fieldCode];
    if (raw === undefined || raw === null || raw === "") continue;
    if (field.fieldType === "IMAGE") {
      labelLines.push(`${field.label}: [image uploaded]`);
    } else {
      labelLines.push(`${field.label}: ${String(raw)}`);
    }
  }

  const identity = await resolveCartIdentity();
  const sourceDataHash = hashPersonalizationData(personalization);

  try {
    const file = await generatePersonalizationPreviewFile({
      width: template.previewWidth,
      height: template.previewHeight,
      labelLines,
    });

    const publicId = randomBytes(16).toString("hex");
    await prisma.personalizationPreview.create({
      data: {
        publicId,
        templateId: template.id,
        userId: identity.kind === "customer" ? identity.userId : null,
        guestTokenHash: identity.kind === "guest" ? identity.tokenHash : null,
        storageKey: file.storageKey,
        sourceDataHash,
        width: file.width,
        height: file.height,
        expiresAt: uploadExpiry(),
      },
    });

    return {
      ok: true,
      previewPublicId: publicId,
      previewUrl: `/api/personalization/previews/${publicId}`,
      message: "Preview generated.",
    };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Could not generate preview.",
    };
  }
}

export async function approvePersonalizationPreviewAction(
  _prev: PersonalizationActionState,
  formData: FormData,
): Promise<PersonalizationActionState> {
  const previewPublicId = String(formData.get("previewPublicId") ?? "");
  const ack = formData.get("previewAck");
  if (!previewPublicId) return { error: "Missing preview." };
  if (ack !== "on" && ack !== "true" && ack !== "1") {
    return { error: "You must confirm the preview acknowledgement." };
  }

  const identity = await resolveCartIdentity();
  const preview = await prisma.personalizationPreview.findUnique({
    where: { publicId: previewPublicId },
  });
  if (!preview) return { error: "Preview not found." };
  if (!identityOwnsPersonalizationResource(identity, preview)) {
    return { error: "Not authorized to approve this preview." };
  }

  await prisma.personalizationPreview.update({
    where: { id: preview.id },
    data: {
      approvedAt: new Date(),
      approvalAckVersion: PREVIEW_APPROVAL_ACK_VERSION,
    },
  });

  revalidatePath(`/products/[slug]`, "page");
  return { ok: true, message: "Preview approved." };
}
