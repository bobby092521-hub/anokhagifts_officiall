import { NextResponse } from "next/server";
import fs from "node:fs/promises";
import path from "node:path";
import { prisma } from "@/lib/db/prisma";
import { resolveCartIdentity } from "@/lib/cart/context";
import { getPersonalizationStorage } from "@/lib/media/storage";
import { identityOwnsPersonalizationResource } from "@/lib/personalization/access";

const MIME_BY_EXT: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
};

export async function GET(
  _request: Request,
  context: { params: Promise<{ publicId: string }> },
) {
  const { publicId } = await context.params;
  const upload = await prisma.personalizationUpload.findUnique({
    where: { publicId },
  });
  if (!upload || upload.status === "FAILED" || upload.status === "EXPIRED" || upload.status === "DELETED") {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const identity = await resolveCartIdentity();
  if (!identityOwnsPersonalizationResource(identity, upload)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const storage = getPersonalizationStorage();
    const abs = storage.resolveAbsolutePath(upload.storageKey);
    const data = await fs.readFile(abs);
    const ext = path.extname(abs).toLowerCase();
    const contentType = upload.mimeType || MIME_BY_EXT[ext] || "application/octet-stream";
    return new NextResponse(data, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "private, no-store",
      },
    });
  } catch {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
}
