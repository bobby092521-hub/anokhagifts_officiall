import "server-only";

import { createHash, randomBytes } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { getPersonalizationStorage } from "@/lib/media/storage";

const MAX_CANVAS = 1200;

export type PreviewGenerateInput = {
  width: number;
  height: number;
  labelLines: string[];
};

export type PreviewGenerateResult = {
  storageKey: string;
  mimeType: string;
  byteSize: number;
  width: number;
  height: number;
  contentHash: string;
};

function boundDimension(value: number, fallback: number): number {
  const n = Number.isFinite(value) ? Math.floor(value) : fallback;
  return Math.min(MAX_CANVAS, Math.max(200, n));
}

function escapeSvg(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

async function renderWithSharp(
  width: number,
  height: number,
  labelLines: string[],
): Promise<Buffer | null> {
  try {
    const sharp = (await import("sharp")).default;
    const lines = labelLines.slice(0, 8).map((l) => l.slice(0, 120));
    const svg = `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
  <rect width="100%" height="100%" fill="#faf7f2"/>
  <rect x="24" y="24" width="${width - 48}" height="${height - 48}" fill="#ffffff" stroke="#1e3a5f" stroke-width="2"/>
  ${lines
    .map(
      (line, i) =>
        `<text x="48" y="${80 + i * 28}" font-family="Arial,sans-serif" font-size="18" fill="#2d2d2d">${escapeSvg(line)}</text>`,
    )
    .join("\n")}
  <text x="${width / 2}" y="${height - 40}" text-anchor="middle" font-family="Arial,sans-serif" font-size="22" fill="#9a7b4f" opacity="0.85">Preview</text>
</svg>`;
    return sharp(Buffer.from(svg)).png().toBuffer();
  } catch {
    return null;
  }
}

function renderSvgFallback(width: number, height: number, labelLines: string[]): Buffer {
  const lines = labelLines.slice(0, 8).map((l) => escapeSvg(l.slice(0, 120)));
  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
  <rect width="100%" height="100%" fill="#faf7f2"/>
  <rect x="24" y="24" width="${width - 48}" height="${height - 48}" fill="#ffffff" stroke="#1e3a5f" stroke-width="2"/>
  ${lines.map((line, i) => `<text x="48" y="${80 + i * 28}" font-size="18" fill="#2d2d2d">${line}</text>`).join("\n")}
  <text x="${width / 2}" y="${height - 40}" text-anchor="middle" font-size="22" fill="#9a7b4f" opacity="0.85">Preview</text>
</svg>`;
  return Buffer.from(svg, "utf8");
}

export async function generatePersonalizationPreviewFile(
  input: PreviewGenerateInput,
): Promise<PreviewGenerateResult> {
  const width = boundDimension(input.width, 800);
  const height = boundDimension(input.height, 600);
  const labelLines =
    input.labelLines.length > 0 ? input.labelLines : ["Personalization preview"];

  let buffer = await renderWithSharp(width, height, labelLines);
  let mimeType = "image/png";
  if (!buffer) {
    buffer = renderSvgFallback(width, height, labelLines);
    mimeType = "image/svg+xml";
  }

  const contentHash = createHash("sha256").update(buffer).digest("hex");
  const storage = getPersonalizationStorage();
  const year = new Date().getUTCFullYear();
  const token = randomBytes(16).toString("hex");
  const ext = mimeType === "image/png" ? "png" : "svg";
  const storageKey = `previews/${year}/${token}-${contentHash.slice(0, 8)}.${ext}`;
  const abs = storage.resolveAbsolutePath(storageKey);
  await fs.mkdir(path.dirname(abs), { recursive: true });
  await fs.writeFile(abs, buffer, { flag: "wx" });

  return {
    storageKey,
    mimeType,
    byteSize: buffer.length,
    width,
    height,
    contentHash,
  };
}
