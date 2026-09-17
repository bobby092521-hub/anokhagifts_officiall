import { requirePermission } from "@/lib/auth/authorize";
import { PERMISSIONS } from "@/lib/auth/types";
import { createBlogPostAction } from "@/app/actions/admin/content";
import { ContentEditorForm } from "@/components/admin/ContentEditorForm";

export default async function NewBlogPostPage() {
  await requirePermission(PERMISSIONS.CONTENT_BLOG_MANAGE);
  return <ContentEditorForm kind="blog" title="New blog post" action={createBlogPostAction} />;
}
