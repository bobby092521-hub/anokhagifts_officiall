import { createHash, randomBytes } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

const MAX_BYTES = 5 * 1024 * 1024;

const ALLOWED_MIME = new Set(["image/jpeg", "image/png", "image/webp"]);

const EXT_BY_MIME: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

/** Subfolders under storage/uploads — served as /api/media/{folder}/... */
export const MEDIA_FOLDERS = [
  "banner",
  "products",
  "category",
  "collections",
  "occasions",
  "recipients",
  "blog",
  "instagram",
] as const;

export type MediaFolder = (typeof MEDIA_FOLDERS)[number];

export function isMediaFolder(value: string): value is MediaFolder {
  return (MEDIA_FOLDERS as readonly string[]).includes(value);
}

export type StoredMedia = {
  key: string;
  publicUrl: string;
  mimeType: string;
  sizeBytes: number;
  folder: MediaFolder | null;
};

export interface MediaStorage {
  save(input: {
    buffer: Buffer;
    mimeType: string;
    originalName?: string;
    folder?: MediaFolder;
  }): Promise<StoredMedia>;
  resolveAbsolutePath(key: string): string;
}

function sanitizeKey(key: string): string {
  const normalized = key.replace(/\\/g, "/").replace(/^\/+/, "");
  if (
    normalized.includes("..") ||
    normalized.includes("\0") ||
    !/^[a-zA-Z0-9/_\-.]+$/.test(normalized)
  ) {
    throw new Error("Invalid media key.");
  }
  return normalized;
}

function publicUrlForKey(key: string): string {
  return `/api/media/${key.split("/").map(encodeURIComponent).join("/")}`;
}

export class LocalDiskStorage implements MediaStorage {
  constructor(private readonly rootDir: string) {}

  resolveAbsolutePath(key: string): string {
    const safeKey = sanitizeKey(key);
    const abs = path.resolve(this.rootDir, safeKey);
    const root = path.resolve(this.rootDir);
    if (!abs.startsWith(root + path.sep) && abs !== root) {
      throw new Error("Path traversal rejected.");
    }
    return abs;
  }

  async save(input: {
    buffer: Buffer;
    mimeType: string;
    originalName?: string;
    folder?: MediaFolder;
  }): Promise<StoredMedia> {
    if (!ALLOWED_MIME.has(input.mimeType)) {
      throw new Error("File type not allowed. Use JPEG, PNG, or WebP.");
    }
    if (input.buffer.length > MAX_BYTES) {
      throw new Error("File exceeds 5MB limit.");
    }
    if (input.folder && !isMediaFolder(input.folder)) {
      throw new Error("Invalid upload folder.");
    }

    const ext = EXT_BY_MIME[input.mimeType];
    const year = new Date().getUTCFullYear();
    const token = randomBytes(16).toString("hex");
    const hash = createHash("sha256").update(input.buffer).digest("hex").slice(0, 8);
    const fileName = `${token}-${hash}.${ext}`;
    const key = input.folder
      ? `${input.folder}/${year}/${fileName}`
      : `${year}/${fileName}`;
    const abs = this.resolveAbsolutePath(key);
    await fs.mkdir(path.dirname(abs), { recursive: true });
    await fs.writeFile(abs, input.buffer, { flag: "wx" });

    return {
      key,
      publicUrl: publicUrlForKey(key),
      mimeType: input.mimeType,
      sizeBytes: input.buffer.length,
      folder: input.folder ?? null,
    };
  }
}

let defaultStorage: LocalDiskStorage | null = null;
let personalizationStorage: LocalDiskStorage | null = null;

export function getMediaStorage(): LocalDiskStorage {
  if (!defaultStorage) {
    const root = path.join(process.cwd(), "storage", "uploads");
    defaultStorage = new LocalDiskStorage(root);
  }
  return defaultStorage;
}

/** Private customer uploads for personalization (not served via public /api/media). */
export function getPersonalizationStorage(): LocalDiskStorage {
  if (!personalizationStorage) {
    const root = path.join(process.cwd(), "storage", "uploads", "personalization");
    personalizationStorage = new LocalDiskStorage(root);
  }
  return personalizationStorage;
}
