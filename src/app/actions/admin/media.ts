"use server";

import { assertPermission } from "@/lib/auth/authorize";
import { PERMISSIONS } from "@/lib/auth/types";
import {
  getMediaStorage,
  isMediaFolder,
  type MediaFolder,
} from "@/lib/media/storage";

export type UploadMediaResult =
  | { ok: true; publicUrl: string; key: string; folder: MediaFolder }
  | { ok: false; error: string };

const FOLDER_PERMISSIONS: Record<MediaFolder, string[]> = {
  banner: [PERMISSIONS.CONTENT_BANNER_MANAGE],
  products: [PERMISSIONS.CATALOGUE_MEDIA_MANAGE, PERMISSIONS.CATALOGUE_PRODUCT_UPDATE],
  category: [PERMISSIONS.CATALOGUE_CATEGORY_MANAGE],
  collections: [PERMISSIONS.CATALOGUE_COLLECTION_MANAGE],
  occasions: [PERMISSIONS.CATALOGUE_OCCASION_MANAGE],
  recipients: [PERMISSIONS.CATALOGUE_RECIPIENT_MANAGE],
  blog: [PERMISSIONS.CONTENT_BLOG_MANAGE],
  instagram: [PERMISSIONS.CONTENT_BANNER_MANAGE],
};

async function assertFolderPermission(folder: MediaFolder) {
  const keys = FOLDER_PERMISSIONS[folder];
  let lastError: unknown;
  for (const key of keys) {
    try {
      await assertPermission(key);
      return;
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError instanceof Error
    ? lastError
    : new Error("You do not have permission to upload to this folder.");
}

export async function uploadAdminMediaAction(
  formData: FormData,
): Promise<UploadMediaResult> {
  try {
    const folderRaw = String(formData.get("folder") ?? "").trim();
    if (!isMediaFolder(folderRaw)) {
      return { ok: false, error: "Invalid upload folder." };
    }
    await assertFolderPermission(folderRaw);

    const file = formData.get("file");
    if (!(file instanceof File) || file.size === 0) {
      return { ok: false, error: "Choose an image file to upload." };
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const stored = await getMediaStorage().save({
      buffer,
      mimeType: file.type || "application/octet-stream",
      originalName: file.name,
      folder: folderRaw,
    });

    return {
      ok: true,
      publicUrl: stored.publicUrl,
      key: stored.key,
      folder: folderRaw,
    };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Upload failed. Please try again.";
    return { ok: false, error: message };
  }
}
