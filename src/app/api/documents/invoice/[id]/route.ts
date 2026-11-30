import { NextResponse } from "next/server";
import fs from "node:fs/promises";
import path from "node:path";
import { prisma } from "@/lib/db/prisma";
import { getSession } from "@/lib/auth/session";
import { isCustomerSession, sessionHasPermission } from "@/lib/auth/rbac";
import { PERMISSIONS } from "@/lib/auth/types";
import {
  guestOrderTokensMatch,
  readGuestOrderAccessToken,
} from "@/lib/checkout/guest-access";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const invoice = await prisma.taxInvoice.findUnique({
    where: { id },
    include: { order: true },
  });
  if (!invoice || invoice.status !== "ISSUED") {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const session = await getSession();
  let allowed = sessionHasPermission(session, PERMISSIONS.INVOICE_VIEW);
  if (!allowed && isCustomerSession(session) && invoice.order.userId === session!.userId) {
    allowed = true;
  }
  if (!allowed && invoice.order.guestAccessTokenHash) {
    const token = await readGuestOrderAccessToken();
    if (token && guestOrderTokensMatch(token, invoice.order.guestAccessTokenHash)) {
      allowed = true;
    }
  }
  if (!allowed) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  if (!invoice.storageKey) {
    return NextResponse.json({ error: "File not available" }, { status: 404 });
  }

  const rel = invoice.storageKey.replace(/^\.\/?/, "");
  const fullPath = path.join(/* turbopackIgnore: true */ process.cwd(), rel);
  try {
    const data = await fs.readFile(fullPath);
    return new NextResponse(data, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${invoice.invoiceNumber.replace(/\//g, "_")}.pdf"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
}
