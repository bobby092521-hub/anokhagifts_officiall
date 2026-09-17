import Link from "next/link";
import { requirePermission } from "@/lib/auth/authorize";
import { PERMISSIONS } from "@/lib/auth/types";
import { prisma } from "@/lib/db/prisma";
import { buildPageMetadata } from "@/lib/seo";
import { assignProductionJobAction } from "@/app/actions/admin/production";

export const dynamic = "force-dynamic";
export const metadata = buildPageMetadata({
  title: "Production jobs",
  description: "Production job queue",
  path: "/dashadmin/production/jobs",
  noIndex: true,
});

export default async function ProductionJobsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  await requirePermission(PERMISSIONS.PRODUCTION_VIEW);
  const { status } = await searchParams;
  const jobs = await prisma.productionJob.findMany({
    where: status ? { status: status as never } : undefined,
    orderBy: [{ priority: "asc" }, { createdAt: "asc" }],
    take: 80,
    include: {
      orderItem: { include: { order: { select: { orderNumber: true } } } },
      assignedTo: { select: { firstName: true, lastName: true } },
    },
  });

  return (
    <div>
      <h1 className="font-heading text-3xl text-brand-blue">Production jobs</h1>
      <form className="mt-4 flex gap-2">
        <input
          name="status"
          defaultValue={status}
          placeholder="Filter status"
          className="rounded-brand-sm border border-soft-border px-3 py-2 text-sm"
        />
        <button type="submit" className="rounded-brand-sm bg-brand-blue px-4 py-2 text-sm text-white">
          Filter
        </button>
      </form>
      <div className="mt-6 overflow-x-auto rounded-brand-lg border border-soft-border bg-white">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b bg-[#F8FAFC]">
            <tr>
              <th className="px-3 py-2">Job</th>
              <th className="px-3 py-2">Order</th>
              <th className="px-3 py-2">Status</th>
              <th className="px-3 py-2">Assignee</th>
              <th className="px-3 py-2">Assign</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((job) => (
              <tr key={job.id} className="border-b border-soft-border">
                <td className="px-3 py-2">
                  <Link
                    href={`/dashadmin/production/jobs/${job.publicId}`}
                    className="font-semibold text-brand-blue hover:underline"
                  >
                    {job.publicId}
                  </Link>
                </td>
                <td className="px-3 py-2">{job.orderItem.order.orderNumber}</td>
                <td className="px-3 py-2">{job.status}</td>
                <td className="px-3 py-2">
                  {job.assignedTo
                    ? `${job.assignedTo.firstName} ${job.assignedTo.lastName}`
                    : "—"}
                </td>
                <td className="px-3 py-2">
                  <form action={assignProductionJobAction} className="flex gap-1">
                    <input type="hidden" name="jobId" value={job.id} />
                    <input
                      name="assignedToId"
                      placeholder="User ID"
                      className="w-28 rounded border px-1 text-xs"
                    />
                    <button type="submit" className="text-xs text-brand-blue">
                      Save
                    </button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
