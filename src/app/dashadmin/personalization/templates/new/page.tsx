import { requirePermission } from "@/lib/auth/authorize";
import { PERMISSIONS } from "@/lib/auth/types";
import { createPersonalizationTemplateAction } from "@/app/actions/admin/personalization-templates";
import { PersonalizationTemplateForm } from "@/components/admin/PersonalizationTemplateForm";

export default async function NewPersonalizationTemplatePage() {
  await requirePermission(PERMISSIONS.PERSONALIZATION_TEMPLATE_CREATE);

  return (
    <PersonalizationTemplateForm
      title="New personalization template"
      createAction={createPersonalizationTemplateAction}
    />
  );
}
