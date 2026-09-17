import "server-only";

import { prisma, disconnectPrisma } from "@/lib/db/prisma";
import { decimalToString } from "@/lib/money";
import type { Prisma } from "@prisma/client";

export { prisma, disconnectPrisma };

export type HealthCheckResult = {
  status: "ok" | "unhealthy";
  reachable: boolean;
  timestamp: string;
};

/** Read-only connectivity check. Never return connection details to clients. */
export async function checkDatabaseHealth(): Promise<HealthCheckResult> {
  const timestamp = new Date().toISOString();
  try {
    await prisma.$queryRaw`SELECT 1`;
    return { status: "ok", reachable: true, timestamp };
  } catch (error) {
    console.error("[db-health] database unreachable", error);
    return { status: "unhealthy", reachable: false, timestamp };
  }
}

/**
 * Prefer interactive transactions for multi-step writes.
 * Example: await withTransaction(async (tx) => { ... })
 */
export async function withTransaction<T>(
  fn: (tx: Prisma.TransactionClient) => Promise<T>,
): Promise<T> {
  return prisma.$transaction(fn);
}

export type PaginationInput = {
  page?: number;
  pageSize?: number;
};

export type PaginationMeta = {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
};

export function normalizePagination(
  input: PaginationInput = {},
  defaults: { pageSize?: number; maxPageSize?: number } = {},
): { skip: number; take: number; page: number; pageSize: number } {
  const maxPageSize = defaults.maxPageSize ?? 100;
  const pageSize = Math.min(
    Math.max(input.pageSize ?? defaults.pageSize ?? 20, 1),
    maxPageSize,
  );
  const page = Math.max(input.page ?? 1, 1);
  return {
    page,
    pageSize,
    skip: (page - 1) * pageSize,
    take: pageSize,
  };
}

export function buildPaginationMeta(
  total: number,
  page: number,
  pageSize: number,
): PaginationMeta {
  return {
    page,
    pageSize,
    total,
    totalPages: Math.max(Math.ceil(total / pageSize), 1),
  };
}

export { decimalToString };
