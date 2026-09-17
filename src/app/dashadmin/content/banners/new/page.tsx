import { requirePermission } from "@/lib/auth/authorize";
import { PERMISSIONS } from "@/lib/auth/types";
import { createBannerAction } from "@/app/actions/admin/content";
import { ContentEditorForm } from "@/components/admin/ContentEditorForm";

export default async function NewBannerPage() {
  await requirePermission(PERMISSIONS.CONTENT_BANNER_MANAGE);
  return (
    <ContentEditorForm kind="banner" title="New banner" action={createBannerAction} />
  );
}
