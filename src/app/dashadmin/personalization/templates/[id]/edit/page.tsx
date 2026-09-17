import { notFound } from "next/navigation";
import { requirePermission, sessionHasPermission } from "@/lib/auth/authorize";
import { getSession } from "@/lib/auth/session";
import { PERMISSIONS } from "@/lib/auth/types";
import { adminGetPersonalizationTemplate } from "@/features/personalization/queries/admin";
import { PersonalizationTemplateForm } from "@/components/admin/PersonalizationTemplateForm";

export default async function EditPersonalizationTemplatePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requirePermission(PERMISSIONS.PERSONALIZATION_TEMPLATE_VIEW);
  const session = await getSession();
  const { id } = await params;
  const template = await adminGetPersonalizationTemplate(id);
  if (!template) notFound();

  return (
    <PersonalizationTemplateForm
      title="Edit template"
      initial={{
        id: template.id,
        familyCode: template.familyCode,
        code: template.code,
        name: template.name,
        description: template.description,
        previewWidth: template.previewWidth,
        previewHeight: template.previewHeight,
        personalizationCharge: template.personalizationCharge.toFixed(2),
        canvasConfig: template.canvasConfig,
        status: template.status,
        version: template.version,
      }}
      canPublish={sessionHasPermission(session, PERMISSIONS.PERSONALIZATION_TEMPLATE_PUBLISH)}
      canRetire={sessionHasPermission(session, PERMISSIONS.PERSONALIZATION_TEMPLATE_RETIRE)}
      canClone={sessionHasPermission(session, PERMISSIONS.PERSONALIZATION_TEMPLATE_CREATE)}
    />
  );
}
