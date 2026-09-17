import { NextResponse } from "next/server";
import fs from "node:fs/promises";
import path from "node:path";
import { prisma } from "@/lib/db/prisma";
import { resolveCartIdentity } from "@/lib/cart/context";
import { getPersonalizationStorage } from "@/lib/media/storage";
import { identityOwnsPersonalizationResource } from "@/lib/personalization/access";

const MIME_BY_EXT: Record<string, string> = {
  ".png": "image/png",
  ".svg": "image/svg+xml",
};

export async function GET(
  _request: Request,
  context: { params: Promise<{ publicId: string }> },
) {
  const { publicId } = await context.params;
  const preview = await prisma.personalizationPreview.findUnique({
    where: { publicId },
  });
  if (!preview) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const identity = await resolveCartIdentity();
  if (!identityOwnsPersonalizationResource(identity, preview)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const storage = getPersonalizationStorage();
    const abs = storage.resolveAbsolutePath(preview.storageKey);
    const data = await fs.readFile(abs);
    const ext = path.extname(abs).toLowerCase();
    const contentType = MIME_BY_EXT[ext] ?? "application/octet-stream";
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
