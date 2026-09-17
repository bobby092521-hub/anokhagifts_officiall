import fs from "node:fs/promises";
import { prisma } from "@/lib/db/prisma";
import {
  CART_ABANDON_AFTER_DAYS,
  CART_LIFECYCLE_BATCH_SIZE,
  TEMP_UPLOAD_MAX_AGE_HOURS,
} from "@/lib/cart/config";
import { getPersonalizationStorage } from "@/lib/media/storage";

export type CartLifecycleResult = {
  expiredCarts: number;
  abandonedCarts: number;
  uploadsMarkedExpired: number;
  uploadsDeleted: number;
  previewsDeleted: number;
  dryRun: boolean;
};

function collectReferencedPublicIds(data: unknown, out: Set<string>): void {
  if (typeof data === "string") {
    if (/^upl_[a-zA-Z0-9_-]+$/.test(data) || /^prv_[a-zA-Z0-9_-]+$/.test(data)) {
      out.add(data);
    }
    return;
  }
  if (Array.isArray(data)) {
    for (const item of data) collectReferencedPublicIds(item, out);
    return;
  }
  if (data && typeof data === "object") {
    for (const value of Object.values(data as Record<string, unknown>)) {
      collectReferencedPublicIds(value, out);
    }
  }
}

async function loadReferencedPersonalizationIds(): Promise<Set<string>> {
  const carts = await prisma.cart.findMany({
    where: { status: { in: ["ACTIVE", "ABANDONED"] } },
    select: {
      items: { select: { personalizationData: true, personalizationPreviewRef: true } },
    },
  });
  const refs = new Set<string>();
  for (const cart of carts) {
    for (const item of cart.items) {
      collectReferencedPublicIds(item.personalizationData, refs);
      if (item.personalizationPreviewRef) {
        refs.add(item.personalizationPreviewRef);
      }
    }
  }
  return refs;
}

export async function runCartLifecycle(options: { dryRun?: boolean } = {}): Promise<CartLifecycleResult> {
  const dryRun = Boolean(options.dryRun);
  const batch = Math.max(1, CART_LIFECYCLE_BATCH_SIZE);
  const now = new Date();
  const abandonBefore = new Date(now.getTime() - CART_ABANDON_AFTER_DAYS * 24 * 60 * 60 * 1000);
  const uploadExpireBefore = new Date(now.getTime() - TEMP_UPLOAD_MAX_AGE_HOURS * 60 * 60 * 1000);

  let expiredCarts = 0;
  let abandonedCarts = 0;
  let uploadsMarkedExpired = 0;
  let uploadsDeleted = 0;
  let previewsDeleted = 0;

  const expireCandidates = await prisma.cart.findMany({
    where: {
      status: "ACTIVE",
      expiresAt: { lte: now },
    },
    select: { id: true },
    take: batch,
  });

  if (!dryRun && expireCandidates.length > 0) {
    const result = await prisma.cart.updateMany({
      where: { id: { in: expireCandidates.map((c) => c.id) } },
      data: { status: "EXPIRED" },
    });
    expiredCarts = result.count;
  } else {
    expiredCarts = expireCandidates.length;
  }

  const abandonCandidates = await prisma.cart.findMany({
    where: {
      status: "ACTIVE",
      lastActivityAt: { lte: abandonBefore },
      OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
    },
    select: { id: true },
    take: batch,
  });

  if (!dryRun && abandonCandidates.length > 0) {
    const result = await prisma.cart.updateMany({
      where: { id: { in: abandonCandidates.map((c) => c.id) } },
      data: { status: "ABANDONED" },
    });
    abandonedCarts = result.count;
  } else {
    abandonedCarts = abandonCandidates.length;
  }

  const referenced = await loadReferencedPersonalizationIds();
  const storage = getPersonalizationStorage();

  const staleUploads = await prisma.personalizationUpload.findMany({
    where: {
      status: { in: ["PENDING", "READY"] },
      OR: [{ expiresAt: { lte: now } }, { createdAt: { lte: uploadExpireBefore } }],
    },
    select: { id: true, publicId: true, storageKey: true },
    take: batch,
  });

  for (const upload of staleUploads) {
    if (referenced.has(upload.publicId)) continue;
    if (dryRun) {
      uploadsMarkedExpired += 1;
      continue;
    }
    await prisma.personalizationUpload.update({
      where: { id: upload.id },
      data: { status: "EXPIRED" },
    });
    uploadsMarkedExpired += 1;
    try {
      await fs.unlink(storage.resolveAbsolutePath(upload.storageKey));
      await prisma.personalizationUpload.update({
        where: { id: upload.id },
        data: { status: "DELETED" },
      });
      uploadsDeleted += 1;
    } catch {
      // File may already be removed; keep EXPIRED row for audit.
    }
  }

  const stalePreviews = await prisma.personalizationPreview.findMany({
    where: {
      OR: [{ expiresAt: { lte: now } }, { createdAt: { lte: uploadExpireBefore } }],
    },
    select: { id: true, publicId: true, storageKey: true },
    take: batch,
  });

  for (const preview of stalePreviews) {
    if (referenced.has(preview.publicId)) continue;
    if (dryRun) {
      previewsDeleted += 1;
      continue;
    }
    try {
      await fs.unlink(storage.resolveAbsolutePath(preview.storageKey));
    } catch {
      // ignore missing file
    }
    await prisma.personalizationPreview.delete({ where: { id: preview.id } });
    previewsDeleted += 1;
  }

  return {
    expiredCarts,
    abandonedCarts,
    uploadsMarkedExpired,
    uploadsDeleted,
    previewsDeleted,
    dryRun,
  };
}
