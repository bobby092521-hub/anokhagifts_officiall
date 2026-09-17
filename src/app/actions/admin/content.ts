"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { AuthError, assertPermission } from "@/lib/auth/authorize";
import { writeAuditLog } from "@/lib/auth/audit";
import { PERMISSIONS } from "@/lib/auth/types";
import {
  type AdminActionState,
  fieldErrorsFromZod,
  parseId,
} from "@/lib/admin/action-utils";
import { ensureUniqueSlug, slugify } from "@/lib/admin/slug";
import { revalidateContentEntity } from "@/lib/admin/revalidate";
import { prisma } from "@/lib/db/prisma";
import {
  parseBannerForm,
  parseBlogForm,
  parsePageForm,
  parsePublicSettingsForm,
  publishedTimestampForStatus,
  PUBLIC_SETTING_KEYS,
} from "@/lib/validation/content";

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

export async function createBannerAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  try {
    const session = await assertPermission(PERMISSIONS.CONTENT_BANNER_MANAGE);
    const parsed = parseBannerForm(formData);
    if (!parsed.success) return { fieldErrors: fieldErrorsFromZod(parsed.error) };
    const data = parsed.data;
    const meta = await clientMeta();

    const banner = await prisma.banner.create({ data });

    await writeAuditLog({
      actorId: session.userId,
      action: "CREATE",
      entityType: "Banner",
      entityId: banner.id,
      metadata: { title: banner.title, status: banner.status },
      ...meta,
    });

    revalidateContentEntity("banners");
    redirect(`/dashadmin/content/banners/${banner.id}/edit`);
  } catch (err) {
    if (err && typeof err === "object" && "digest" in err) throw err;
    return actionError(err);
  }
}

export async function updateBannerAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  try {
    const session = await assertPermission(PERMISSIONS.CONTENT_BANNER_MANAGE);
    const bannerId = parseId(formData);
    if (!bannerId) return { error: "Banner not found." };
    const parsed = parseBannerForm(formData);
    if (!parsed.success) return { fieldErrors: fieldErrorsFromZod(parsed.error) };
    const data = parsed.data;
    const meta = await clientMeta();

    const banner = await prisma.banner.update({
      where: { id: bannerId },
      data,
    });

    await writeAuditLog({
      actorId: session.userId,
      action: "UPDATE",
      entityType: "Banner",
      entityId: banner.id,
      metadata: { status: banner.status },
      ...meta,
    });

    revalidateContentEntity("banners");
    return { ok: true, message: "Banner saved." };
  } catch (err) {
    return actionError(err);
  }
}

export async function archiveBannerAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  try {
    const session = await assertPermission(PERMISSIONS.CONTENT_BANNER_MANAGE);
    const bannerId = parseId(formData);
    if (!bannerId) return { error: "Banner not found." };
    const meta = await clientMeta();

    const banner = await prisma.banner.update({
      where: { id: bannerId },
      data: { status: "ARCHIVED" },
    });

    await writeAuditLog({
      actorId: session.userId,
      action: "DELETE",
      entityType: "Banner",
      entityId: banner.id,
      metadata: { archived: true },
      ...meta,
    });

    revalidateContentEntity("banners");
    return { ok: true, message: "Banner archived." };
  } catch (err) {
    return actionError(err);
  }
}

export async function createPageAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  try {
    const session = await assertPermission(PERMISSIONS.CONTENT_PAGE_MANAGE);
    const parsed = parsePageForm(formData);
    if (!parsed.success) return { fieldErrors: fieldErrorsFromZod(parsed.error) };
    const data = parsed.data;
    const meta = await clientMeta();

    const slug = data.slug
      ? slugify(data.slug)
      : await ensureUniqueSlug(data.title, async (s) =>
          Boolean(await prisma.page.findFirst({ where: { slug: s } })),
        );

    const publishedAt = publishedTimestampForStatus(data.status, null);

    const page = await prisma.page.create({
      data: {
        title: data.title,
        slug,
        content: data.content,
        status: data.status,
        seoTitle: data.seoTitle,
        seoDescription: data.seoDescription,
        publishedAt,
      },
    });

    await writeAuditLog({
      actorId: session.userId,
      action: "CREATE",
      entityType: "Page",
      entityId: page.id,
      metadata: { slug: page.slug },
      ...meta,
    });

    revalidateContentEntity("pages", page.slug);
    redirect(`/dashadmin/content/pages/${page.id}/edit`);
  } catch (err) {
    if (err && typeof err === "object" && "digest" in err) throw err;
    return actionError(err);
  }
}

export async function updatePageAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  try {
    const session = await assertPermission(PERMISSIONS.CONTENT_PAGE_MANAGE);
    const pageId = parseId(formData);
    if (!pageId) return { error: "Page not found." };
    const parsed = parsePageForm(formData);
    if (!parsed.success) return { fieldErrors: fieldErrorsFromZod(parsed.error) };
    const data = parsed.data;
    const meta = await clientMeta();

    const existing = await prisma.page.findUnique({ where: { id: pageId } });
    if (!existing) return { error: "Page not found." };

    let slug = existing.slug;
    if (data.slug) {
      const next = slugify(data.slug);
      if (next !== existing.slug) {
        slug = await ensureUniqueSlug(next, async (s) =>
          Boolean(
            await prisma.page.findFirst({ where: { slug: s, id: { not: pageId } } }),
          ),
        );
      }
    }

    const publishedAt = publishedTimestampForStatus(data.status, existing.publishedAt);

    const page = await prisma.page.update({
      where: { id: pageId },
      data: {
        title: data.title,
        slug,
        content: data.content,
        status: data.status,
        seoTitle: data.seoTitle,
        seoDescription: data.seoDescription,
        publishedAt,
      },
    });

    await writeAuditLog({
      actorId: session.userId,
      action: "UPDATE",
      entityType: "Page",
      entityId: page.id,
      metadata: { slug: page.slug },
      ...meta,
    });

    revalidateContentEntity("pages", page.slug);
    if (existing.slug !== page.slug) {
      revalidateContentEntity("pages", existing.slug);
    }
    return { ok: true, message: "Page saved." };
  } catch (err) {
    return actionError(err);
  }
}

export async function archivePageAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  try {
    const session = await assertPermission(PERMISSIONS.CONTENT_PAGE_MANAGE);
    const pageId = parseId(formData);
    if (!pageId) return { error: "Page not found." };
    const meta = await clientMeta();

    const existing = await prisma.page.findUnique({ where: { id: pageId } });
    if (!existing) return { error: "Page not found." };

    const page = await prisma.page.update({
      where: { id: pageId },
      data: { status: "ARCHIVED", publishedAt: null },
    });

    await writeAuditLog({
      actorId: session.userId,
      action: "DELETE",
      entityType: "Page",
      entityId: page.id,
      metadata: { archived: true },
      ...meta,
    });

    revalidateContentEntity("pages", page.slug);
    return { ok: true, message: "Page archived." };
  } catch (err) {
    return actionError(err);
  }
}

export async function createBlogPostAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  try {
    const session = await assertPermission(PERMISSIONS.CONTENT_BLOG_MANAGE);
    const parsed = parseBlogForm(formData);
    if (!parsed.success) return { fieldErrors: fieldErrorsFromZod(parsed.error) };
    const data = parsed.data;
    const meta = await clientMeta();

    const slug = data.slug
      ? slugify(data.slug)
      : await ensureUniqueSlug(data.title, async (s) =>
          Boolean(await prisma.blogPost.findFirst({ where: { slug: s } })),
        );

    const publishedAt = publishedTimestampForStatus(data.status, null);

    const post = await prisma.blogPost.create({
      data: {
        title: data.title,
        slug,
        excerpt: data.excerpt,
        content: data.content,
        featuredImage: data.featuredImage,
        status: data.status,
        seoTitle: data.seoTitle,
        seoDescription: data.seoDescription,
        publishedAt,
        authorId: session.userId,
      },
    });

    await writeAuditLog({
      actorId: session.userId,
      action: "CREATE",
      entityType: "BlogPost",
      entityId: post.id,
      metadata: { slug: post.slug },
      ...meta,
    });

    revalidateContentEntity("blog", post.slug);
    redirect(`/dashadmin/content/blog/${post.id}/edit`);
  } catch (err) {
    if (err && typeof err === "object" && "digest" in err) throw err;
    return actionError(err);
  }
}

export async function updateBlogPostAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  try {
    const session = await assertPermission(PERMISSIONS.CONTENT_BLOG_MANAGE);
    const postId = parseId(formData);
    if (!postId) return { error: "Post not found." };
    const parsed = parseBlogForm(formData);
    if (!parsed.success) return { fieldErrors: fieldErrorsFromZod(parsed.error) };
    const data = parsed.data;
    const meta = await clientMeta();

    const existing = await prisma.blogPost.findUnique({ where: { id: postId } });
    if (!existing) return { error: "Post not found." };

    let slug = existing.slug;
    if (data.slug) {
      const next = slugify(data.slug);
      if (next !== existing.slug) {
        slug = await ensureUniqueSlug(next, async (s) =>
          Boolean(
            await prisma.blogPost.findFirst({ where: { slug: s, id: { not: postId } } }),
          ),
        );
      }
    }

    const publishedAt = publishedTimestampForStatus(data.status, existing.publishedAt);

    const post = await prisma.blogPost.update({
      where: { id: postId },
      data: {
        title: data.title,
        slug,
        excerpt: data.excerpt,
        content: data.content,
        featuredImage: data.featuredImage,
        status: data.status,
        seoTitle: data.seoTitle,
        seoDescription: data.seoDescription,
        publishedAt,
      },
    });

    await writeAuditLog({
      actorId: session.userId,
      action: "UPDATE",
      entityType: "BlogPost",
      entityId: post.id,
      metadata: { slug: post.slug },
      ...meta,
    });

    revalidateContentEntity("blog", post.slug);
    if (existing.slug !== post.slug) {
      revalidateContentEntity("blog", existing.slug);
    }
    return { ok: true, message: "Blog post saved." };
  } catch (err) {
    return actionError(err);
  }
}

export async function archiveBlogPostAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  try {
    const session = await assertPermission(PERMISSIONS.CONTENT_BLOG_MANAGE);
    const postId = parseId(formData);
    if (!postId) return { error: "Post not found." };
    const meta = await clientMeta();

    const existing = await prisma.blogPost.findUnique({ where: { id: postId } });
    if (!existing) return { error: "Post not found." };

    const post = await prisma.blogPost.update({
      where: { id: postId },
      data: { status: "ARCHIVED", publishedAt: null },
    });

    await writeAuditLog({
      actorId: session.userId,
      action: "DELETE",
      entityType: "BlogPost",
      entityId: post.id,
      metadata: { archived: true },
      ...meta,
    });

    revalidateContentEntity("blog", post.slug);
    return { ok: true, message: "Blog post archived." };
  } catch (err) {
    return actionError(err);
  }
}

export async function updatePublicSettingsAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  try {
    const session = await assertPermission(PERMISSIONS.SETTINGS_PUBLIC_MANAGE);
    const parsed = parsePublicSettingsForm(formData);
    if (!parsed.success) return { fieldErrors: fieldErrorsFromZod(parsed.error) };
    const data = parsed.data;
    const meta = await clientMeta();

    await prisma.$transaction(
      PUBLIC_SETTING_KEYS.map((key) =>
        prisma.siteSetting.upsert({
          where: { key },
          create: {
            key,
            value: data[key],
            valueType: key === "homepage_show_bestsellers" ? "BOOLEAN" : "STRING",
            groupName: "public",
            isPublic: true,
            description: `Public setting: ${key}`,
          },
          update: {
            value: data[key],
            isPublic: true,
            groupName: "public",
          },
        }),
      ),
    );

    await writeAuditLog({
      actorId: session.userId,
      action: "UPDATE",
      entityType: "SiteSetting",
      entityId: null,
      metadata: { keys: [...PUBLIC_SETTING_KEYS] },
      ...meta,
    });

    revalidateContentEntity("settings");
    return { ok: true, message: "Public settings saved." };
  } catch (err) {
    return actionError(err);
  }
}
