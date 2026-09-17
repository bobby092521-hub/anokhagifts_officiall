import { notFound } from "next/navigation";
import { requirePermission } from "@/lib/auth/authorize";
import { PERMISSIONS } from "@/lib/auth/types";
import { archiveBlogPostAction, updateBlogPostAction } from "@/app/actions/admin/content";
import { ContentEditorForm } from "@/components/admin/ContentEditorForm";
import { prisma } from "@/lib/db/prisma";

type Props = { params: Promise<{ id: string }> };

export default async function EditBlogPostPage({ params }: Props) {
  await requirePermission(PERMISSIONS.CONTENT_BLOG_MANAGE);
  const { id } = await params;
  const post = await prisma.blogPost.findUnique({ where: { id } });
  if (!post) notFound();

  return (
    <ContentEditorForm
      kind="blog"
      title={`Edit · ${post.title}`}
      action={updateBlogPostAction}
      archiveAction={archiveBlogPostAction}
      initial={{
        id: post.id,
        title: post.title,
        slug: post.slug,
        excerpt: post.excerpt,
        content: post.content,
        featuredImage: post.featuredImage,
        status: post.status,
        seoTitle: post.seoTitle,
        seoDescription: post.seoDescription,
      }}
    />
  );
}
