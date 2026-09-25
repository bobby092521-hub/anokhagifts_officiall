import Link from "next/link";
import type { OrderCustomerPhoto } from "@/lib/personalization/order-photos";

export function AdminOrderCustomerPhotos({
  photos,
}: {
  photos: OrderCustomerPhoto[];
}) {
  if (photos.length === 0) {
    return (
      <p className="text-sm text-muted">No customer photos attached to this order.</p>
    );
  }

  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
      {photos.map((photo, index) => (
        <li
          key={`${photo.orderItemId}-${photo.publicId}`}
          className="overflow-hidden rounded-brand-md border border-soft-border bg-white"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photo.previewUrl}
            alt={`Customer photo ${index + 1}`}
            className="aspect-square w-full object-cover"
          />
          <div className="space-y-1 p-2">
            <p className="truncate text-xs font-semibold text-charcoal">
              {index + 1}. {photo.productName}
            </p>
            <p className="truncate text-[0.65rem] text-muted">SKU {photo.sku}</p>
            <p className="text-[0.65rem] text-muted">
              {(photo.byteSize / 1024).toFixed(0)} KB · {photo.mimeType.replace("image/", "")}
            </p>
            <Link
              href={photo.downloadUrl}
              className="inline-block text-xs font-semibold text-brand-blue hover:underline"
            >
              Download
            </Link>
          </div>
        </li>
      ))}
    </ul>
  );
}
