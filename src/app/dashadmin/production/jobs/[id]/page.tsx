import Link from "next/link";
import { notFound } from "next/navigation";
import { requirePermission } from "@/lib/auth/authorize";
import { PERMISSIONS } from "@/lib/auth/types";
import { prisma } from "@/lib/db/prisma";
import { buildPageMetadata } from "@/lib/seo";
import {
  completeProductionJobAction,
  updateProductionJobStatusAction,
} from "@/app/actions/admin/production";
import { getOrderCustomerPhotos } from "@/lib/personalization/order-photos";
import { AdminOrderCustomerPhotos } from "@/components/admin/AdminOrderCustomerPhotos";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return buildPageMetadata({
    title: `Job ${id}`,
    description: "Production job detail",
    path: `/dashadmin/production/jobs/${id}`,
    noIndex: true,
  });
}

export default async function ProductionJobDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requirePermission(PERMISSIONS.PRODUCTION_VIEW);
  const { id } = await params;
  const job = await prisma.productionJob.findUnique({
    where: { publicId: id },
    include: {
      orderItem: { include: { order: true } },
      assignedTo: { select: { firstName: true, lastName: true, email: true } },
    },
  });
  if (!job) notFound();

  const customerPhotos = await getOrderCustomerPhotos([job.orderItem]);

  return (
    <div>
      <Link href="/dashadmin/production/jobs" className="text-sm text-brand-blue hover:underline">
        ← Jobs
      </Link>
      <h1 className="mt-4 font-heading text-3xl text-brand-blue">{job.publicId}</h1>
      <p className="mt-2 text-sm text-muted">
        Order {job.orderItem.order.orderNumber} · {job.orderItem.productName} · {job.status}
      </p>
      <p className="text-sm">
        Assignee:{" "}
        {job.assignedTo
          ? `${job.assignedTo.firstName} ${job.assignedTo.lastName}`
          : "Unassigned"}
      </p>
      {job.internalNotes ? (
        <p className="mt-4 text-sm text-muted">Notes: {job.internalNotes}</p>
      ) : null}

      <section className="mt-6">
        <h2 className="font-semibold">Customer photos</h2>
        <p className="mt-1 text-sm text-muted">
          Use these images on the customer&apos;s selected frame.
        </p>
        <div className="mt-3">
          <AdminOrderCustomerPhotos photos={customerPhotos} />
        </div>
      </section>

      <form
        action={updateProductionJobStatusAction}
        className="mt-8 max-w-md space-y-3 rounded-lg border p-4"
      >
        <input type="hidden" name="jobId" value={job.id} />
        <input type="hidden" name="publicId" value={job.publicId} />
        <label className="block text-sm">
          New status
          <input
            name="status"
            className="mt-1 w-full rounded border px-2 py-1"
            placeholder="IN_PRODUCTION"
          />
        </label>
        <label className="block text-sm">
          Reason
          <input name="reason" className="mt-1 w-full rounded border px-2 py-1" />
        </label>
        <label className="block text-sm">
          Internal notes
          <textarea
            name="internalNotes"
            className="mt-1 w-full rounded border px-2 py-1"
            rows={2}
          />
        </label>
        <button type="submit" className="rounded bg-brand-blue px-4 py-2 text-sm text-white">
          Update status
        </button>
      </form>

      <form
        action={completeProductionJobAction}
        className="mt-4 max-w-md space-y-2 rounded-lg border p-4"
      >
        <input type="hidden" name="jobId" value={job.id} />
        <label className="block text-sm">
          Complete reason
          <input name="reason" required className="mt-1 w-full rounded border px-2 py-1" />
        </label>
        <button type="submit" className="rounded bg-brand-gold px-4 py-2 text-sm text-white">
          Mark completed
        </button>
      </form>
    </div>
  );
}
