import Link from "next/link";
import { requirePermission } from "@/lib/auth/authorize";
import { PERMISSIONS } from "@/lib/auth/types";
import { adminListBlogPosts, adminListPages } from "@/features/content/queries";
import { prisma } from "@/lib/db/prisma";

export default async function ContentOverviewPage() {
  await requirePermission(PERMISSIONS.CONTENT_PAGE_MANAGE);
  const [pages, posts, banners] = await Promise.all([
    adminListPages(1, 1),
    adminListBlogPosts(1, 1),
    prisma.banner.count(),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-3xl text-brand-blue">Content</h1>
        <p className="mt-2 text-muted">
          {pages.total} pages · {posts.total} blog posts · {banners} banners
        </p>
      </div>
      <div className="flex flex-wrap gap-3">
        <Link
          href="/dashadmin/content/pages"
          className="rounded-full bg-brand-blue px-5 py-2 text-sm font-semibold text-white"
        >
          Pages
        </Link>
        <Link
          href="/dashadmin/content/blog"
          className="rounded-full border border-soft-border bg-white px-5 py-2 text-sm font-semibold"
        >
          Blog
        </Link>
        <Link
          href="/dashadmin/content/banners"
          className="rounded-full border border-soft-border bg-white px-5 py-2 text-sm font-semibold"
        >
          Banners
        </Link>
      </div>
    </div>
  );
}
