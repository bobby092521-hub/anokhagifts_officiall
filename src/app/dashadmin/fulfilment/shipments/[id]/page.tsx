import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requirePermission } from "@/lib/auth/authorize";
import { PERMISSIONS } from "@/lib/auth/types";
import { prisma } from "@/lib/db/prisma";
import { buildPageMetadata } from "@/lib/seo";
import {
  assignAwbAction,
  cancelShipmentAction,
  generateLabelAction,
  generateManifestAction,
  schedulePickupAction,
} from "@/app/actions/admin/fulfilment";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return buildPageMetadata({
    title: `Shipment ${id}`,
    description: "Shipment detail",
    path: `/dashadmin/fulfilment/shipments/${id}`,
    noIndex: true,
  });
}

function ProviderForm({
  action,
  shipmentId,
  children,
}: {
  action: (formData: FormData) => Promise<void>;
  shipmentId: string;
  children?: ReactNode;
}) {
  return (
    <form action={action} className="mt-4 max-w-md space-y-2 rounded border p-3">
      <input type="hidden" name="shipmentId" value={shipmentId} />
      {children}
      <label className="block text-xs">
        Confirm provider write (type yes)
        <input name="confirm" required className="mt-1 w-full rounded border px-2 py-1" />
      </label>
      <button type="submit" className="rounded bg-brand-blue px-3 py-1 text-sm text-white">
        Submit
      </button>
    </form>
  );
}

export default async function ShipmentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requirePermission(PERMISSIONS.FULFILMENT_VIEW);
  const { id } = await params;
  const shipment = await prisma.shipment.findUnique({
    where: { publicId: id },
    include: {
      order: { select: { orderNumber: true } },
      trackingEvents: { orderBy: { eventAt: "desc" }, take: 15 },
    },
  });
  if (!shipment) notFound();

  return (
    <div>
      <Link href="/dashadmin/fulfilment/shipments" className="text-sm text-brand-blue hover:underline">
        ← Shipments
      </Link>
      <h1 className="mt-4 font-heading text-3xl text-brand-blue">{shipment.publicId}</h1>
      <p className="text-sm text-muted">
        Order {shipment.order.orderNumber} · {shipment.status}
        {shipment.awbNumber ? ` · AWB ${shipment.awbNumber}` : ""}
      </p>

      <ProviderForm action={assignAwbAction} shipmentId={shipment.id}>
        <input name="courierId" placeholder="Courier ID" required className="w-full rounded border px-2 py-1 text-sm" />
      </ProviderForm>

      <ProviderForm action={generateLabelAction} shipmentId={shipment.id} />
      <ProviderForm action={generateManifestAction} shipmentId={shipment.id} />

      <ProviderForm action={schedulePickupAction} shipmentId={shipment.id}>
        <input name="pickupDate" type="date" required className="w-full rounded border px-2 py-1 text-sm" />
      </ProviderForm>

      <form action={cancelShipmentAction} className="mt-4 max-w-md space-y-2 rounded border border-red-200 p-3">
        <input type="hidden" name="shipmentId" value={shipment.id} />
        <input name="reason" required placeholder="Cancel reason" className="w-full rounded border px-2 py-1 text-sm" />
        <input name="confirm" required placeholder="yes" className="w-full rounded border px-2 py-1 text-sm" />
        <button type="submit" className="rounded bg-red-600 px-3 py-1 text-sm text-white">
          Cancel shipment
        </button>
      </form>

      {shipment.labelUrl || shipment.labelStorageKey ? (
        <p className="mt-4 text-sm">
          <Link href={`/api/documents/shipment/${shipment.id}/label`} className="text-brand-blue">
            Label document
          </Link>
        </p>
      ) : null}

      <h2 className="mt-8 font-semibold">Tracking events</h2>
      <ol className="mt-2 space-y-1 text-sm text-muted">
        {shipment.trackingEvents.map((e) => (
          <li key={e.id}>
            {e.eventAt.toLocaleString("en-IN")} — {e.normalizedStatus ?? e.status}
            {e.description ? `: ${e.description}` : ""}
          </li>
        ))}
      </ol>
    </div>
  );
}
