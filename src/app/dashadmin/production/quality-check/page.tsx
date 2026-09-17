import Link from "next/link";
import { requirePermission } from "@/lib/auth/authorize";
import { PERMISSIONS } from "@/lib/auth/types";
import { prisma } from "@/lib/db/prisma";
import { buildPageMetadata } from "@/lib/seo";
import { productionQualityCheckAction } from "@/app/actions/admin/production";

export const dynamic = "force-dynamic";
export const metadata = buildPageMetadata({
  title: "Quality check",
  description: "Production QC queue",
  path: "/dashadmin/production/quality-check",
  noIndex: true,
});

export default async function ProductionQualityCheckPage() {
  await requirePermission(PERMISSIONS.PRODUCTION_QUALITY_CHECK);
  const jobs = await prisma.productionJob.findMany({
    where: { status: "QUALITY_CHECK" },
    orderBy: { updatedAt: "asc" },
    take: 40,
    include: { orderItem: { include: { order: { select: { orderNumber: true } } } } },
  });

  return (
    <div>
      <h1 className="font-heading text-3xl text-brand-blue">Quality check</h1>
      <div className="mt-6 space-y-4">
        {jobs.map((job) => (
          <div key={job.id} className="rounded-lg border bg-white p-4">
            <p className="font-semibold">
              <Link href={`/dashadmin/production/jobs/${job.publicId}`} className="text-brand-blue">
                {job.publicId}
              </Link>{" "}
              · {job.orderItem.order.orderNumber}
            </p>
            <form action={productionQualityCheckAction} className="mt-3 flex flex-wrap gap-2">
              <input type="hidden" name="jobId" value={job.id} />
              <select name="qcResult" className="rounded border px-2 py-1 text-sm">
                <option value="PASSED">PASSED</option>
                <option value="FAILED">FAILED</option>
              </select>
              <input name="status" defaultValue="READY_TO_PACK" className="rounded border px-2 py-1 text-sm" />
              <input name="qcNotes" placeholder="QC notes" className="rounded border px-2 py-1 text-sm" />
              <input name="reason" placeholder="Reason" required className="rounded border px-2 py-1 text-sm" />
              <button type="submit" className="rounded bg-brand-blue px-3 py-1 text-sm text-white">
                Submit QC
              </button>
            </form>
          </div>
        ))}
        {!jobs.length ? <p className="text-sm text-muted">No jobs awaiting QC.</p> : null}
      </div>
    </div>
  );
}
