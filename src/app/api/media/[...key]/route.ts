import { NextResponse } from "next/server";
import fs from "node:fs/promises";
import path from "node:path";
import { getMediaStorage } from "@/lib/media/storage";

const MIME_BY_EXT: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
};

export async function GET(
  _request: Request,
  context: { params: Promise<{ key: string[] }> },
) {
  const { key: segments } = await context.params;
  const key = segments.map(decodeURIComponent).join("/");

  try {
    const storage = getMediaStorage();
    const abs = storage.resolveAbsolutePath(key);
    const data = await fs.readFile(abs);
    const ext = path.extname(abs).toLowerCase();
    const contentType = MIME_BY_EXT[ext] ?? "application/octet-stream";

    return new NextResponse(data, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
}
