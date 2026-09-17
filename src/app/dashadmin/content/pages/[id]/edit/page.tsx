import { notFound } from "next/navigation";
import { requirePermission } from "@/lib/auth/authorize";
import { PERMISSIONS } from "@/lib/auth/types";
import { archivePageAction, updatePageAction } from "@/app/actions/admin/content";
import { ContentEditorForm } from "@/components/admin/ContentEditorForm";
import { prisma } from "@/lib/db/prisma";

type Props = { params: Promise<{ id: string }> };

export default async function EditPagePage({ params }: Props) {
  await requirePermission(PERMISSIONS.CONTENT_PAGE_MANAGE);
  const { id } = await params;
  const page = await prisma.page.findUnique({ where: { id } });
  if (!page) notFound();

  return (
    <ContentEditorForm
      kind="page"
      title={`Edit · ${page.title}`}
      action={updatePageAction}
      archiveAction={archivePageAction}
      initial={{
        id: page.id,
        title: page.title,
        slug: page.slug,
        content: page.content,
        status: page.status,
        seoTitle: page.seoTitle,
        seoDescription: page.seoDescription,
      }}
    />
  );
}
