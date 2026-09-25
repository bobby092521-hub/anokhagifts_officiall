import { NextResponse } from "next/server";
import fs from "node:fs/promises";
import path from "node:path";
import { prisma } from "@/lib/db/prisma";
import { getSession } from "@/lib/auth/session";
import { sessionHasPermission } from "@/lib/auth/rbac";
import { PERMISSIONS } from "@/lib/auth/types";
import { getPersonalizationStorage } from "@/lib/media/storage";

const MIME_BY_EXT: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
};

function canViewCustomerUploads(
  session: Awaited<ReturnType<typeof getSession>>,
): boolean {
  return (
    sessionHasPermission(session, PERMISSIONS.ORDER_VIEW) ||
    sessionHasPermission(session, PERMISSIONS.FULFILMENT_VIEW) ||
    sessionHasPermission(session, PERMISSIONS.PRODUCTION_VIEW) ||
    sessionHasPermission(session, PERMISSIONS.PERSONALIZATION_PREVIEW_VIEW)
  );
}

export async function GET(
  request: Request,
  context: { params: Promise<{ publicId: string }> },
) {
  const session = await getSession();
  if (!canViewCustomerUploads(session)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { publicId } = await context.params;
  const upload = await prisma.personalizationUpload.findUnique({
    where: { publicId },
  });
  if (
    !upload ||
    upload.status === "FAILED" ||
    upload.status === "EXPIRED" ||
    upload.status === "DELETED"
  ) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  try {
    const storage = getPersonalizationStorage();
    const abs = storage.resolveAbsolutePath(upload.storageKey);
    const data = await fs.readFile(abs);
    const ext = path.extname(abs).toLowerCase();
    const contentType = upload.mimeType || MIME_BY_EXT[ext] || "application/octet-stream";
    const wantDownload = new URL(request.url).searchParams.get("download") === "1";
    const fileName = `customer-photo-${upload.publicId}${ext || ".jpg"}`;

    return new NextResponse(data, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "private, no-store",
        ...(wantDownload
          ? {
              "Content-Disposition": `attachment; filename="${fileName}"`,
            }
          : {
              "Content-Disposition": `inline; filename="${fileName}"`,
            }),
      },
    });
  } catch {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
}
