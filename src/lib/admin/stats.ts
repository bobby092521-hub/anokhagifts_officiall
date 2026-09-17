import "server-only";

import { prisma } from "@/lib/db/prisma";

export async function getAdminDashboardStats() {
  const [
    productsActive,
    productsDraft,
    categories,
    collections,
    occasions,
    recipients,
    pagesPublished,
    pagesDraft,
    blogPublished,
    blogDraft,
    bannersPublished,
    bannersDraft,
    cartsActive,
    cartsAbandoned,
    cartsExpired,
  ] = await Promise.all([
    prisma.product.count({ where: { deletedAt: null, status: "ACTIVE" } }),
    prisma.product.count({ where: { deletedAt: null, status: "DRAFT" } }),
    prisma.category.count({ where: { deletedAt: null } }),
    prisma.collection.count({ where: { deletedAt: null } }),
    prisma.occasion.count(),
    prisma.recipient.count(),
    prisma.page.count({ where: { status: "PUBLISHED" } }),
    prisma.page.count({ where: { status: "DRAFT" } }),
    prisma.blogPost.count({ where: { status: "PUBLISHED" } }),
    prisma.blogPost.count({ where: { status: "DRAFT" } }),
    prisma.banner.count({ where: { status: "PUBLISHED" } }),
    prisma.banner.count({ where: { status: "DRAFT" } }),
    prisma.cart.count({ where: { status: "ACTIVE" } }),
    prisma.cart.count({ where: { status: "ABANDONED" } }),
    prisma.cart.count({ where: { status: "EXPIRED" } }),
  ]);

  return {
    productsActive,
    productsDraft,
    categories,
    collections,
    occasions,
    recipients,
    pagesPublished,
    pagesDraft,
    blogPublished,
    blogDraft,
    bannersPublished,
    bannersDraft,
    cartsActive,
    cartsAbandoned,
    cartsExpired,
  };
}
