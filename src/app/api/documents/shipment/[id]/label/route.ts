import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { getSession } from "@/lib/auth/session";
import { sessionHasPermission } from "@/lib/auth/rbac";
import { PERMISSIONS } from "@/lib/auth/types";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const session = await getSession();
  if (
    !sessionHasPermission(session, PERMISSIONS.FULFILMENT_MANAGE) &&
    !sessionHasPermission(session, PERMISSIONS.SHIPMENT_GENERATE_LABEL)
  ) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const shipment = await prisma.shipment.findUnique({ where: { id } });
  if (!shipment) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (shipment.labelUrl) {
    return NextResponse.redirect(shipment.labelUrl);
  }

  return NextResponse.json({ error: "Label not generated" }, { status: 404 });
}
