"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { Prisma } from "@prisma/client";
import { PersonalizationTemplateStatus } from "@prisma/client";
import { AuthError, assertPermission } from "@/lib/auth/authorize";
import { writeAuditLog } from "@/lib/auth/audit";
import { PERMISSIONS } from "@/lib/auth/types";
import {
  type AdminActionState,
  fieldErrorsFromZod,
  parseId,
} from "@/lib/admin/action-utils";
import { buildTemplateCode } from "@/lib/personalization/admin-code";
import {
  parsePersonalizationTemplateDraft,
  templateIdSchema,
} from "@/lib/validation/personalization-template";
import { prisma } from "@/lib/db/prisma";

async function clientMeta() {
  const h = await headers();
  return {
    ipAddress: h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? h.get("x-real-ip"),
    userAgent: h.get("user-agent"),
  };
}

function actionError(err: unknown): AdminActionState {
  if (err instanceof AuthError) return { error: err.message };
  if (err instanceof Error) return { error: err.message };
  return { error: "Something went wrong." };
}

function assertDraftEditable(status: PersonalizationTemplateStatus): void {
  if (status === PersonalizationTemplateStatus.PUBLISHED) {
    throw new Error("Published templates are immutable. Clone to a new draft or retire.");
  }
  if (status === PersonalizationTemplateStatus.RETIRED) {
    throw new Error("Retired templates cannot be edited.");
  }
}

export async function createPersonalizationTemplateAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  try {
    const session = await assertPermission(PERMISSIONS.PERSONALIZATION_TEMPLATE_CREATE);
    const parsed = parsePersonalizationTemplateDraft(formData);
    if (!parsed.success) return { fieldErrors: fieldErrorsFromZod(parsed.error) };
    const data = parsed.data;
    const meta = await clientMeta();

    const familyCode = data.familyCode.toUpperCase();
    const max = await prisma.personalizationTemplate.aggregate({
      where: { familyCode },
      _max: { version: true },
    });
    const version = (max._max.version ?? 0) + 1;
    const code = buildTemplateCode(familyCode, version);

    let canvasConfig: Prisma.InputJsonValue;
    try {
      canvasConfig = JSON.parse(data.canvasConfigJson) as Prisma.InputJsonValue;
    } catch {
      return { fieldErrors: { canvasConfigJson: "Invalid JSON." } };
    }

    const created = await prisma.personalizationTemplate.create({
      data: {
        code,
        familyCode,
        version,
        status: PersonalizationTemplateStatus.DRAFT,
        name: data.name,
        description: data.description || null,
        previewWidth: data.previewWidth,
        previewHeight: data.previewHeight,
        canvasConfig,
        personalizationCharge: data.personalizationCharge,
        isActive: true,
      },
    });

    await writeAuditLog({
      actorId: session.userId,
      action: "CREATE",
      entityType: "PersonalizationTemplate",
      entityId: created.id,
      metadata: { code: created.code, familyCode },
      ...meta,
    });

    redirect(`/dashadmin/personalization/templates/${created.id}/edit`);
  } catch (err) {
    if (err && typeof err === "object" && "digest" in err) throw err;
    return actionError(err);
  }
}

export async function updatePersonalizationTemplateAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  try {
    const session = await assertPermission(PERMISSIONS.PERSONALIZATION_TEMPLATE_UPDATE);
    const parsed = parsePersonalizationTemplateDraft(formData);
    if (!parsed.success) return { fieldErrors: fieldErrorsFromZod(parsed.error) };
    const data = parsed.data;
    if (!data.id) return { error: "Template not found." };
    const meta = await clientMeta();

    const existing = await prisma.personalizationTemplate.findUnique({
      where: { id: data.id },
    });
    if (!existing) return { error: "Template not found." };
    assertDraftEditable(existing.status);

    let canvasConfig: Prisma.InputJsonValue;
    try {
      canvasConfig = JSON.parse(data.canvasConfigJson) as Prisma.InputJsonValue;
    } catch {
      return { fieldErrors: { canvasConfigJson: "Invalid JSON." } };
    }

    const updated = await prisma.personalizationTemplate.update({
      where: { id: existing.id },
      data: {
        name: data.name,
        description: data.description || null,
        previewWidth: data.previewWidth,
        previewHeight: data.previewHeight,
        canvasConfig,
        personalizationCharge: data.personalizationCharge,
      },
    });

    await writeAuditLog({
      actorId: session.userId,
      action: "UPDATE",
      entityType: "PersonalizationTemplate",
      entityId: updated.id,
      metadata: { code: updated.code },
      ...meta,
    });

    return { ok: true, message: "Draft saved.", id: updated.id };
  } catch (err) {
    return actionError(err);
  }
}

export async function publishPersonalizationTemplateAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  try {
    const session = await assertPermission(PERMISSIONS.PERSONALIZATION_TEMPLATE_PUBLISH);
    const id = parseId(formData);
    if (!id) return { error: "Template not found." };
    const meta = await clientMeta();

    const existing = await prisma.personalizationTemplate.findUnique({ where: { id } });
    if (!existing) return { error: "Template not found." };
    if (existing.status !== PersonalizationTemplateStatus.DRAFT) {
      return { error: "Only draft templates can be published." };
    }

    const publishedAt = new Date();
    const updated = await prisma.personalizationTemplate.update({
      where: { id },
      data: {
        status: PersonalizationTemplateStatus.PUBLISHED,
        publishedAt,
        isActive: true,
      },
    });

    await writeAuditLog({
      actorId: session.userId,
      action: "STATUS_CHANGE",
      entityType: "PersonalizationTemplate",
      entityId: updated.id,
      metadata: { code: updated.code, from: "DRAFT", to: "PUBLISHED" },
      ...meta,
    });

    return { ok: true, message: "Template published." };
  } catch (err) {
    return actionError(err);
  }
}

export async function retirePersonalizationTemplateAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  try {
    const session = await assertPermission(PERMISSIONS.PERSONALIZATION_TEMPLATE_RETIRE);
    const id = parseId(formData);
    if (!id) return { error: "Template not found." };
    const meta = await clientMeta();

    const existing = await prisma.personalizationTemplate.findUnique({ where: { id } });
    if (!existing) return { error: "Template not found." };
    if (existing.status !== PersonalizationTemplateStatus.PUBLISHED) {
      return { error: "Only published templates can be retired." };
    }

    const updated = await prisma.personalizationTemplate.update({
      where: { id },
      data: {
        status: PersonalizationTemplateStatus.RETIRED,
        isActive: false,
      },
    });

    await writeAuditLog({
      actorId: session.userId,
      action: "STATUS_CHANGE",
      entityType: "PersonalizationTemplate",
      entityId: updated.id,
      metadata: { code: updated.code, from: "PUBLISHED", to: "RETIRED" },
      ...meta,
    });

    return { ok: true, message: "Template retired." };
  } catch (err) {
    return actionError(err);
  }
}

export async function clonePersonalizationTemplateAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  try {
    const session = await assertPermission(PERMISSIONS.PERSONALIZATION_TEMPLATE_CREATE);
    const parsed = templateIdSchema.safeParse({ id: parseId(formData) });
    if (!parsed.success) return { error: "Template not found." };
    const meta = await clientMeta();

    const source = await prisma.personalizationTemplate.findUnique({
      where: { id: parsed.data.id },
      include: { fields: { orderBy: { sortOrder: "asc" } } },
    });
    if (!source) return { error: "Template not found." };
    if (source.status !== PersonalizationTemplateStatus.PUBLISHED) {
      return { error: "Clone a published template to start a new draft version." };
    }

    const max = await prisma.personalizationTemplate.aggregate({
      where: { familyCode: source.familyCode },
      _max: { version: true },
    });
    const version = (max._max.version ?? source.version) + 1;
    const code = buildTemplateCode(source.familyCode, version);

    const created = await prisma.$transaction(async (tx) => {
      const draft = await tx.personalizationTemplate.create({
        data: {
          code,
          familyCode: source.familyCode,
          version,
          status: PersonalizationTemplateStatus.DRAFT,
          name: `${source.name} (draft v${version})`,
          description: source.description,
          previewWidth: source.previewWidth,
          previewHeight: source.previewHeight,
          canvasConfig: source.canvasConfig as Prisma.InputJsonValue,
          personalizationCharge: source.personalizationCharge,
          isActive: true,
        },
      });

      for (const field of source.fields) {
        await tx.personalizationField.create({
          data: {
            templateId: draft.id,
            fieldCode: field.fieldCode,
            label: field.label,
            fieldType: field.fieldType,
            isRequired: field.isRequired,
            minCharacters: field.minCharacters,
            maxCharacters: field.maxCharacters,
            minImageWidth: field.minImageWidth,
            minImageHeight: field.minImageHeight,
            allowedFileTypes: field.allowedFileTypes,
            positionX: field.positionX,
            positionY: field.positionY,
            width: field.width,
            height: field.height,
            defaultValue: field.defaultValue,
            configuration: field.configuration ?? undefined,
            sortOrder: field.sortOrder,
          },
        });
      }

      return draft;
    });

    await writeAuditLog({
      actorId: session.userId,
      action: "CREATE",
      entityType: "PersonalizationTemplate",
      entityId: created.id,
      metadata: {
        code: created.code,
        clonedFrom: source.code,
        familyCode: source.familyCode,
      },
      ...meta,
    });

    redirect(`/dashadmin/personalization/templates/${created.id}/edit`);
  } catch (err) {
    if (err && typeof err === "object" && "digest" in err) throw err;
    return actionError(err);
  }
}
