import { requirePermission } from "@/lib/auth/authorize";
import { PERMISSIONS } from "@/lib/auth/types";
import { createPageAction } from "@/app/actions/admin/content";
import { ContentEditorForm } from "@/components/admin/ContentEditorForm";

export default async function NewPagePage() {
  await requirePermission(PERMISSIONS.CONTENT_PAGE_MANAGE);
  return <ContentEditorForm kind="page" title="New page" action={createPageAction} />;
}
