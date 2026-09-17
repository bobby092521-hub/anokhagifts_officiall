import "server-only";

import type { PersonalizationTemplateStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { buildPaginationMeta, DEFAULT_PAGE_SIZE } from "@/lib/pagination";

export type AdminTemplateListFilters = {
  q?: string;
  status?: PersonalizationTemplateStatus | "ALL";
  page?: number;
  pageSize?: number;
};

export async function adminListPersonalizationTemplates(
  filters: AdminTemplateListFilters = {},
) {
  const page = Math.max(1, filters.page ?? 1);
  const pageSize = Math.min(100, filters.pageSize ?? DEFAULT_PAGE_SIZE);
  const q = filters.q?.trim();
  const status = filters.status && filters.status !== "ALL" ? filters.status : undefined;

  const where: Prisma.PersonalizationTemplateWhereInput = {
    ...(status ? { status } : {}),
    ...(q
      ? {
          OR: [
            { name: { contains: q } },
            { code: { contains: q } },
            { familyCode: { contains: q } },
          ],
        }
      : {}),
  };

  const [total, items] = await Promise.all([
    prisma.personalizationTemplate.count({ where }),
    prisma.personalizationTemplate.findMany({
      where,
      select: {
        id: true,
        code: true,
        familyCode: true,
        name: true,
        status: true,
        version: true,
        personalizationCharge: true,
        publishedAt: true,
        updatedAt: true,
      },
      orderBy: [{ familyCode: "asc" }, { version: "desc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  return {
    items,
    ...buildPaginationMeta(total, page, pageSize),
  };
}

export async function adminGetPersonalizationTemplate(id: string) {
  return prisma.personalizationTemplate.findUnique({
    where: { id },
    include: {
      fields: { orderBy: { sortOrder: "asc" } },
    },
  });
}

export async function adminListTemplateFamilyVersions(familyCode: string) {
  return prisma.personalizationTemplate.findMany({
    where: { familyCode },
    select: {
      id: true,
      code: true,
      name: true,
      status: true,
      version: true,
      publishedAt: true,
      updatedAt: true,
    },
    orderBy: { version: "desc" },
  });
}
