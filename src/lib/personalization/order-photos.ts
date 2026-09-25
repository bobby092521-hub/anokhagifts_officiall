import "server-only";

import { prisma } from "@/lib/db/prisma";
import {
  extractCustomerPhotos,
  MAX_CUSTOMER_PHOTOS,
} from "@/lib/personalization/photos";

export type OrderCustomerPhoto = {
  publicId: string;
  mimeType: string;
  byteSize: number;
  fieldCode: string | null;
  status: string;
  previewUrl: string;
  downloadUrl: string;
  orderItemId: string;
  productName: string;
  sku: string;
};

/**
 * Resolve customer-uploaded photos attached to order line personalization data.
 */
export async function getOrderCustomerPhotos(
  orderItems: Array<{
    id: string;
    productName: string;
    sku: string;
    personalizationData: unknown;
  }>,
): Promise<OrderCustomerPhoto[]> {
  const refs: Array<{
    publicId: string;
    orderItemId: string;
    productName: string;
    sku: string;
  }> = [];

  for (const item of orderItems) {
    const data =
      item.personalizationData && typeof item.personalizationData === "object"
        ? (item.personalizationData as Record<string, unknown>)
        : null;
    const photos = extractCustomerPhotos(data).slice(0, MAX_CUSTOMER_PHOTOS);
    for (const publicId of photos) {
      refs.push({
        publicId,
        orderItemId: item.id,
        productName: item.productName,
        sku: item.sku,
      });
    }
  }

  if (refs.length === 0) return [];

  const uniqueIds = [...new Set(refs.map((r) => r.publicId))];
  const uploads = await prisma.personalizationUpload.findMany({
    where: {
      publicId: { in: uniqueIds },
      status: { in: ["READY", "PENDING"] },
    },
  });
  const byId = new Map(uploads.map((u) => [u.publicId, u]));

  const results: OrderCustomerPhoto[] = [];
  for (const ref of refs) {
    const upload = byId.get(ref.publicId);
    if (!upload) continue;
    results.push({
      publicId: upload.publicId,
      mimeType: upload.mimeType,
      byteSize: upload.byteSize,
      fieldCode: upload.fieldCode,
      status: upload.status,
      previewUrl: `/api/admin/personalization/uploads/${upload.publicId}`,
      downloadUrl: `/api/admin/personalization/uploads/${upload.publicId}?download=1`,
      orderItemId: ref.orderItemId,
      productName: ref.productName,
      sku: ref.sku,
    });
  }
  return results;
}
