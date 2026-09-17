import Link from "next/link";
import { requirePermission } from "@/lib/auth/authorize";
import { PERMISSIONS } from "@/lib/auth/types";
import { prisma } from "@/lib/db/prisma";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const metadata = buildPageMetadata({
  title: "Production",
  description: "Production overview",
  path: "/dashadmin/production",
  noIndex: true,
});

export default async function ProductionOverviewPage() {
  await requirePermission(PERMISSIONS.PRODUCTION_VIEW);
  const [pending, inProgress, qc] = await Promise.all([
    prisma.productionJob.count({ where: { status: "PENDING" } }),
    prisma.productionJob.count({
      where: { status: { in: ["IN_PRODUCTION", "PRINTING", "FRAMING"] } },
    }),
    prisma.productionJob.count({ where: { status: "QUALITY_CHECK" } }),
  ]);

  return (
    <div>
      <h1 className="font-heading text-3xl text-brand-blue">Production</h1>
      <p className="mt-2 text-sm text-muted">Personalized order fulfilment queue.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-brand-lg border border-soft-border bg-white p-4">
          <p className="text-sm text-muted">Pending</p>
          <p className="font-heading text-2xl text-brand-blue">{pending}</p>
        </div>
        <div className="rounded-brand-lg border border-soft-border bg-white p-4">
          <p className="text-sm text-muted">In production</p>
          <p className="font-heading text-2xl text-brand-blue">{inProgress}</p>
        </div>
        <div className="rounded-brand-lg border border-soft-border bg-white p-4">
          <p className="text-sm text-muted">Quality check</p>
          <p className="font-heading text-2xl text-brand-blue">{qc}</p>
        </div>
      </div>
      <ul className="mt-8 space-y-2 text-sm font-semibold text-brand-blue">
        <li>
          <Link href="/dashadmin/production/jobs" className="hover:underline">
            All jobs →
          </Link>
        </li>
        <li>
          <Link href="/dashadmin/production/quality-check" className="hover:underline">
            Quality check queue →
          </Link>
        </li>
      </ul>
    </div>
  );
}
