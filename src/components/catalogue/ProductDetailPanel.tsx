"use client";

/* eslint-disable react-hooks/set-state-in-effect -- sync useActionState upload results into local photo list */

import { useRouter } from "next/navigation";
import { useActionState, useEffect, useMemo, useRef, useState, useTransition } from "react";
import type { ProductDetailData } from "@/features/catalogue/types";
import type { StorefrontPersonalizationTemplate } from "@/lib/personalization/template";
import { MAX_CUSTOMER_PHOTOS } from "@/lib/personalization/limits";
import { addToCartAction, type CartActionState } from "@/app/actions/cart";
import { addToWishlistAction, type WishlistActionState } from "@/app/actions/wishlist";
import {
  uploadPersonalizationImageAction,
} from "@/app/actions/personalization";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { SelectField, TextArea, TextField } from "@/components/ui/FormControls";

type Props = {
  product: ProductDetailData;
  isLoggedIn: boolean;
  templatesByVariant: Record<string, StorefrontPersonalizationTemplate | null>;
};

type UploadedPhoto = {
  publicId: string;
  name: string;
  localUrl?: string;
};

const cartInitial: CartActionState = {};
const wishInitial: WishlistActionState = {};
const persInitial = {};
const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
const ALLOWED_PHOTO_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

export function ProductDetailPanel({ product, isLoggedIn, templatesByVariant }: Props) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [variantId, setVariantId] = useState(product.variants[0]?.id ?? "");
  const [quantity, setQuantity] = useState(1);
  const [extraFields, setExtraFields] = useState<Record<string, string>>({});
  const [photos, setPhotos] = useState<UploadedPhoto[]>([]);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploading, startUpload] = useTransition();

  const [cartState, cartAction, cartPending] = useActionState(addToCartAction, cartInitial);
  const [wishState, wishAction, wishPending] = useActionState(addToWishlistAction, wishInitial);

  const selectedVariant = useMemo(
    () => product.variants.find((v) => v.id === variantId) ?? product.variants[0],
    [product.variants, variantId],
  );

  const template = variantId ? templatesByVariant[variantId] ?? null : null;
  const displayPrice = selectedVariant?.price ?? product.price;
  const displayCompare = selectedVariant?.compareAtPrice ?? product.compareAtPrice;

  const personalizationJson = useMemo(
    () =>
      JSON.stringify({
        ...extraFields,
        customerPhotos: photos.map((photo) => photo.publicId),
      }),
    [extraFields, photos],
  );

  useEffect(() => {
    if (cartState.ok && cartState.redirectTo) {
      router.push(cartState.redirectTo);
    }
  }, [cartState.ok, cartState.redirectTo, router]);

  const setField = (code: string, value: string) => {
    setExtraFields((prev) => ({ ...prev, [code]: value }));
  };

  const uploadFiles = (fileList: FileList | null) => {
    if (!fileList?.length) return;

    const remaining = MAX_CUSTOMER_PHOTOS - photos.length;
    if (remaining <= 0) {
      setUploadError(`You can upload at most ${MAX_CUSTOMER_PHOTOS} photos.`);
      return;
    }

    const selected = Array.from(fileList).slice(0, remaining);
    const invalid = selected.find(
      (file) => !ALLOWED_PHOTO_TYPES.has(file.type) || file.size > MAX_PHOTO_BYTES,
    );
    if (invalid) {
      if (!ALLOWED_PHOTO_TYPES.has(invalid.type)) {
        setUploadError("Only JPEG, PNG, or WebP images are allowed.");
      } else {
        setUploadError(`"${invalid.name}" is over 5MB. Please choose a smaller image.`);
      }
      return;
    }

    setUploadError(null);
    startUpload(async () => {
      for (const file of selected) {
        const localUrl = URL.createObjectURL(file);
        const body = new FormData();
        body.set("fieldCode", "customerPhotos");
        body.set("file", file);
        const result = await uploadPersonalizationImageAction(persInitial, body);
        if (!result.ok || !result.uploadPublicId) {
          URL.revokeObjectURL(localUrl);
          setUploadError(result.error ?? "Upload failed. Please try a smaller image.");
          break;
        }
        setPhotos((prev) => {
          if (prev.length >= MAX_CUSTOMER_PHOTOS) {
            URL.revokeObjectURL(localUrl);
            return prev;
          }
          if (prev.some((photo) => photo.publicId === result.uploadPublicId)) {
            URL.revokeObjectURL(localUrl);
            return prev;
          }
          return [
            ...prev,
            { publicId: result.uploadPublicId!, name: file.name, localUrl },
          ];
        });
      }
    });
  };

  const removePhoto = (publicId: string) => {
    setPhotos((prev) => {
      const target = prev.find((photo) => photo.publicId === publicId);
      if (target?.localUrl) URL.revokeObjectURL(target.localUrl);
      return prev.filter((photo) => photo.publicId !== publicId);
    });
  };

  const canAddToCart =
    Boolean(selectedVariant?.id) &&
    (!product.isPersonalizable || photos.length > 0) &&
    !cartPending;

  const textFields =
    template?.fields.filter((field) => field.fieldType !== "IMAGE") ?? [];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-muted">SKU {selectedVariant?.sku ?? product.publicCode}</p>
        <div className="mt-2 flex flex-wrap items-baseline gap-3">
          <span className="text-3xl font-semibold text-brand-blue">{displayPrice.formatted}</span>
          {displayCompare ? (
            <span className="text-lg text-muted line-through">{displayCompare.formatted}</span>
          ) : null}
        </div>
        {template ? (
          <p className="mt-2 text-sm text-muted">
            Personalization from ₹{template.personalizationCharge} (added per item)
          </p>
        ) : null}
      </div>

      {product.variants.length > 1 ? (
        <div>
          <p className="text-sm font-semibold text-charcoal">Choose variant</p>
          <ul className="mt-3 space-y-2">
            {product.variants.map((variant) => (
              <li key={variant.id}>
                <label className="flex cursor-pointer items-start gap-3 rounded-brand-md border border-soft-border px-4 py-3 has-[:checked]:border-brand-blue has-[:checked]:bg-brand-blue/5">
                  <input
                    type="radio"
                    name="variant"
                    value={variant.id}
                    checked={variantId === variant.id}
                    onChange={() => setVariantId(variant.id)}
                    className="mt-1"
                  />
                  <span>
                    <span className="font-medium">{variant.name}</span>
                    <span className="mt-1 block text-sm text-muted">
                      {[variant.size, variant.colour, variant.material, variant.finish]
                        .filter(Boolean)
                        .join(" · ")}
                    </span>
                    <span className="text-sm font-semibold text-brand-blue">
                      {variant.price.formatted}
                    </span>
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {product.isPersonalizable ? (
        <div className="space-y-4 rounded-brand-lg border border-soft-border bg-warm-ivory-deep/40 p-4">
          <div>
            <h2 className="font-heading text-lg text-charcoal">Upload your photos</h2>
            <p className="mt-1 text-sm text-muted">
              Upload a high-resolution photo (JPEG, PNG or WebP · max 5MB each). Up to{" "}
              {MAX_CUSTOMER_PHOTOS} images.
            </p>
          </div>

          <div
            className="rounded-brand-md border-2 border-dashed border-soft-border bg-white px-4 py-8 text-center transition hover:border-brand-gold"
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault();
              uploadFiles(event.dataTransfer.files);
            }}
          >
            <p className="text-sm font-semibold text-charcoal">
              Drag & drop your files or browse
            </p>
            <p className="mt-1 text-xs text-muted">
              {photos.length}/{MAX_CUSTOMER_PHOTOS} photos uploaded
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              className="sr-only"
              onChange={(event) => {
                uploadFiles(event.target.files);
                event.currentTarget.value = "";
              }}
            />
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="mt-4"
              disabled={uploading || photos.length >= MAX_CUSTOMER_PHOTOS}
              onClick={() => fileInputRef.current?.click()}
            >
              {uploading ? "Uploading…" : "Browse files"}
            </Button>
          </div>

          {photos.length ? (
            <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5">
              {photos.map((photo, index) => (
                <li
                  key={photo.publicId}
                  className="relative overflow-hidden rounded-brand-md border border-soft-border bg-white shadow-sm"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={
                      photo.localUrl ??
                      `/api/personalization/uploads/${photo.publicId}`
                    }
                    alt={photo.name}
                    className="aspect-square w-full object-cover"
                  />
                  <button
                    type="button"
                    className="absolute right-1 top-1 rounded-full bg-charcoal/80 px-2 py-0.5 text-xs font-semibold text-white"
                    onClick={() => removePhoto(photo.publicId)}
                  >
                    ×
                  </button>
                  <p className="truncate px-2 py-1 text-[0.65rem] text-muted">
                    {index + 1}/{photos.length} · {photo.name}
                  </p>
                </li>
              ))}
            </ul>
          ) : null}

          {textFields.length ? (
            <div className="space-y-3 border-t border-soft-border pt-4">
              <p className="text-sm font-semibold text-charcoal">Optional details</p>
              {textFields.map((field) => {
                if (field.fieldType === "MULTILINE_TEXT") {
                  return (
                    <TextArea
                      key={field.id}
                      label={field.label + (field.isRequired ? " *" : "")}
                      name={field.fieldCode}
                      value={extraFields[field.fieldCode] ?? ""}
                      onChange={(e) => setField(field.fieldCode, e.target.value)}
                      maxLength={field.maxCharacters ?? 500}
                      required={field.isRequired}
                    />
                  );
                }
                if (field.fieldType === "SELECT") {
                  const config = field.configuration as { options?: string[] } | null;
                  const options = (config?.options ?? []).map((o) => ({
                    value: o,
                    label: o,
                  }));
                  return (
                    <SelectField
                      key={field.id}
                      label={field.label + (field.isRequired ? " *" : "")}
                      name={field.fieldCode}
                      value={extraFields[field.fieldCode] ?? ""}
                      onChange={(e) => setField(field.fieldCode, e.target.value)}
                      options={[{ value: "", label: "Choose…" }, ...options]}
                      required={field.isRequired}
                    />
                  );
                }
                return (
                  <TextField
                    key={field.id}
                    label={field.label + (field.isRequired ? " *" : "")}
                    name={field.fieldCode}
                    value={extraFields[field.fieldCode] ?? field.defaultValue ?? ""}
                    onChange={(e) => setField(field.fieldCode, e.target.value)}
                    maxLength={field.maxCharacters ?? 200}
                    required={field.isRequired}
                    type={field.fieldType === "DATE" ? "date" : "text"}
                  />
                );
              })}
            </div>
          ) : null}

          {uploadError ? (
            <Alert title="Upload" variant="error">
              {uploadError}
            </Alert>
          ) : null}
        </div>
      ) : null}

      <div className="flex items-center gap-3">
        <p className="text-sm font-semibold text-charcoal">Quantity</p>
        <div className="inline-flex items-center rounded-brand-md border border-soft-border bg-white">
          <button
            type="button"
            className="btn-tap px-3 py-2 text-lg font-semibold text-charcoal"
            aria-label="Decrease quantity"
            onClick={() => setQuantity((value) => Math.max(1, value - 1))}
          >
            −
          </button>
          <span className="min-w-10 text-center text-sm font-semibold">{quantity}</span>
          <button
            type="button"
            className="btn-tap px-3 py-2 text-lg font-semibold text-charcoal"
            aria-label="Increase quantity"
            onClick={() => setQuantity((value) => Math.min(20, value + 1))}
          >
            +
          </button>
        </div>
      </div>

      {cartState.error ? (
        <Alert title="Cart" variant="error">
          {cartState.error}
        </Alert>
      ) : null}
      {cartState.ok ? (
        <Alert title="Cart" variant="success">
          {cartState.message ?? "Added to cart."} Taking you to shipping details…
        </Alert>
      ) : null}
      {wishState.error ? (
        <Alert title="Wishlist" variant="error">
          {wishState.error}
        </Alert>
      ) : null}
      {wishState.ok ? (
        <Alert title="Wishlist" variant="success">
          {wishState.message}
        </Alert>
      ) : null}

      <div className="space-y-3">
        <form action={cartAction}>
          <input type="hidden" name="productId" value={product.id} />
          <input type="hidden" name="variantId" value={selectedVariant?.id ?? ""} />
          <input type="hidden" name="quantity" value={String(quantity)} />
          <input type="hidden" name="goCheckout" value="0" />
          {template ? <input type="hidden" name="templateId" value={template.id} /> : null}
          {product.isPersonalizable ? (
            <input type="hidden" name="personalizationJson" value={personalizationJson} />
          ) : null}
          <Button
            type="submit"
            disabled={!canAddToCart || uploading}
            className="w-full uppercase tracking-wide sm:w-auto sm:min-w-[16rem]"
          >
            {cartPending ? "Adding…" : "Add to cart"}
          </Button>
        </form>

        {!selectedVariant ? (
          <p className="text-sm text-red-700">
            This product is not ready for purchase yet. Please try another item or contact support.
          </p>
        ) : null}

        {product.isPersonalizable && selectedVariant && photos.length === 0 ? (
          <p className="text-sm text-muted">
            Upload at least 1 photo (up to {MAX_CUSTOMER_PHOTOS}) to enable Add to cart.
          </p>
        ) : null}

        <p className="text-xs text-muted">
          Next: review your cart → enter shipping &amp; billing → pay securely with Razorpay.
        </p>

        <form action={wishAction}>
          <input type="hidden" name="productId" value={product.id} />
          <input type="hidden" name="variantId" value={selectedVariant?.id ?? ""} />
          <Button type="submit" variant="outline" disabled={wishPending || !isLoggedIn}>
            {isLoggedIn ? "Save to wishlist" : "Sign in to wishlist"}
          </Button>
        </form>
      </div>
    </div>
  );
}
