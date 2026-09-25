import "server-only";

import { prisma } from "@/lib/db/prisma";
import type { CartIdentity } from "@/lib/cart/context";
import { identityOwnsPersonalizationResource } from "@/lib/personalization/access";
import { MAX_CUSTOMER_PHOTOS } from "@/lib/personalization/limits";

export { MAX_CUSTOMER_PHOTOS };

export function extractCustomerPhotos(
  data: Record<string, unknown> | null | undefined,
): string[] {
  if (!data) return [];
  const raw = data.customerPhotos;
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => (typeof item === "string" ? item.trim() : ""))
    .filter((id) => id.length > 0)
    .slice(0, MAX_CUSTOMER_PHOTOS);
}

export async function assertCustomerPhotosOwned(
  photoIds: string[],
  identity: CartIdentity,
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (photoIds.length < 1) {
    return { ok: false, error: "Please upload at least one photo." };
  }
  if (photoIds.length > MAX_CUSTOMER_PHOTOS) {
    return {
      ok: false,
      error: `You can upload at most ${MAX_CUSTOMER_PHOTOS} photos.`,
    };
  }

  const unique = [...new Set(photoIds)];
  const uploads = await prisma.personalizationUpload.findMany({
    where: {
      publicId: { in: unique },
      status: "READY",
    },
  });
  if (uploads.length !== unique.length) {
    return { ok: false, error: "One or more uploaded photos are missing. Please re-upload." };
  }
  for (const upload of uploads) {
    if (!identityOwnsPersonalizationResource(identity, upload)) {
      return { ok: false, error: "Upload not authorized for this account." };
    }
  }
  return { ok: true };
}
