"use client";

/* eslint-disable react-hooks/set-state-in-effect -- sync useActionState upload/preview results into editable local state */

import Image from "next/image";
import { useActionState, useEffect, useMemo, useState } from "react";
import type { ProductDetailData } from "@/features/catalogue/types";
import type { StorefrontPersonalizationTemplate } from "@/lib/personalization/template";
import { addToCartAction, type CartActionState } from "@/app/actions/cart";
import { addToWishlistAction, type WishlistActionState } from "@/app/actions/wishlist";
import {
  approvePersonalizationPreviewAction,
  generatePersonalizationPreviewAction,
  uploadPersonalizationImageAction,
  type PersonalizationActionState,
} from "@/app/actions/personalization";
import { PREVIEW_APPROVAL_TEXT } from "@/lib/cart/config";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { SelectField, TextArea, TextField } from "@/components/ui/FormControls";

type Props = {
  product: ProductDetailData;
  isLoggedIn: boolean;
  templatesByVariant: Record<string, StorefrontPersonalizationTemplate | null>;
};

const cartInitial: CartActionState = {};
const wishInitial: WishlistActionState = {};
const persInitial: PersonalizationActionState = {};

export function ProductDetailPanel({ product, isLoggedIn, templatesByVariant }: Props) {
  const [variantId, setVariantId] = useState(product.variants[0]?.id ?? "");
  const [personalization, setPersonalization] = useState<Record<string, string>>({});
  const [previewPublicId, setPreviewPublicId] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewApproved, setPreviewApproved] = useState(false);

  const [cartState, cartAction, cartPending] = useActionState(addToCartAction, cartInitial);
  const [wishState, wishAction, wishPending] = useActionState(addToWishlistAction, wishInitial);
  const [uploadState, uploadAction, uploadPending] = useActionState(
    uploadPersonalizationImageAction,
    persInitial,
  );
  const [previewState, previewAction, previewPending] = useActionState(
    generatePersonalizationPreviewAction,
    persInitial,
  );
  const [approveState, approveAction, approvePending] = useActionState(
    approvePersonalizationPreviewAction,
    persInitial,
  );

  const selectedVariant = useMemo(
    () => product.variants.find((v) => v.id === variantId) ?? product.variants[0],
    [product.variants, variantId],
  );

  const template = variantId ? templatesByVariant[variantId] ?? null : null;
  const displayPrice = selectedVariant?.price ?? product.price;
  const displayCompare = selectedVariant?.compareAtPrice ?? product.compareAtPrice;
  const personalizationJson = useMemo(() => JSON.stringify(personalization), [personalization]);

  const resetPreview = () => {
    setPreviewPublicId(null);
    setPreviewUrl(null);
    setPreviewApproved(false);
  };

  const setField = (code: string, value: string) => {
    setPersonalization((prev) => ({ ...prev, [code]: value }));
    resetPreview();
  };

  const onVariantChange = (id: string) => {
    setVariantId(id);
    resetPreview();
  };

  useEffect(() => {
    if (uploadState.ok && uploadState.uploadPublicId && uploadState.uploadFieldCode) {
      setPersonalization((prev) => ({
        ...prev,
        [uploadState.uploadFieldCode!]: uploadState.uploadPublicId!,
      }));
      resetPreview();
    }
  }, [uploadState.ok, uploadState.uploadPublicId, uploadState.uploadFieldCode]);

  useEffect(() => {
    if (previewState.ok && previewState.previewPublicId && previewState.previewUrl) {
      setPreviewPublicId(previewState.previewPublicId);
      setPreviewUrl(previewState.previewUrl);
      setPreviewApproved(false);
    }
  }, [previewState.ok, previewState.previewPublicId, previewState.previewUrl]);

  const isPreviewApproved = previewApproved || Boolean(approveState.ok);

  const persError = uploadState.error || previewState.error || approveState.error;
  const persOk =
    uploadState.message || previewState.message || approveState.message
      ? [uploadState.message, previewState.message, approveState.message].filter(Boolean).join(" ")
      : null;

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
                    onChange={() => onVariantChange(variant.id)}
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

      {product.isPersonalizable && template ? (
        <div className="space-y-4 rounded-brand-lg border border-soft-border bg-warm-ivory-deep/40 p-4">
          <h2 className="font-heading text-lg text-charcoal">Personalize your gift</h2>
          {template.fields.map((field) => {
            if (field.fieldType === "IMAGE") {
              return (
                <div key={field.id} className="space-y-2">
                  <p className="text-sm font-semibold text-charcoal">
                    {field.label}
                    {field.isRequired ? " *" : ""}
                  </p>
                  <form action={uploadAction} className="flex flex-wrap items-end gap-3">
                    <input type="hidden" name="fieldCode" value={field.fieldCode} />
                    <input type="file" name="file" accept="image/jpeg,image/png,image/webp" required />
                    <Button type="submit" size="sm" variant="outline" disabled={uploadPending}>
                      Upload
                    </Button>
                  </form>
                  {personalization[field.fieldCode] ? (
                    <p className="text-xs text-muted">Image uploaded for this field.</p>
                  ) : null}
                </div>
              );
            }
            if (field.fieldType === "MULTILINE_TEXT") {
              return (
                <TextArea
                  key={field.id}
                  label={field.label + (field.isRequired ? " *" : "")}
                  name={field.fieldCode}
                  value={personalization[field.fieldCode] ?? ""}
                  onChange={(e) => setField(field.fieldCode, e.target.value)}
                  maxLength={field.maxCharacters ?? 500}
                  required={field.isRequired}
                />
              );
            }
            if (field.fieldType === "SELECT") {
              const config = field.configuration as { options?: string[] } | null;
              const options = (config?.options ?? []).map((o) => ({ value: o, label: o }));
              return (
                <SelectField
                  key={field.id}
                  label={field.label + (field.isRequired ? " *" : "")}
                  name={field.fieldCode}
                  value={personalization[field.fieldCode] ?? ""}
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
                value={personalization[field.fieldCode] ?? field.defaultValue ?? ""}
                onChange={(e) => setField(field.fieldCode, e.target.value)}
                maxLength={field.maxCharacters ?? 200}
                required={field.isRequired}
                type={field.fieldType === "DATE" ? "date" : "text"}
              />
            );
          })}

          {persError ? (
            <Alert title="Personalization" variant="error">
              {persError}
            </Alert>
          ) : null}
          {persOk ? (
            <Alert title="Personalization" variant="success">
              {persOk}
            </Alert>
          ) : null}

          <form action={previewAction} className="flex flex-wrap gap-3">
            <input type="hidden" name="productId" value={product.id} />
            <input type="hidden" name="variantId" value={selectedVariant?.id ?? ""} />
            <input type="hidden" name="templateId" value={template.id} />
            <input type="hidden" name="personalizationJson" value={personalizationJson} readOnly />
            <Button type="submit" variant="outline" disabled={previewPending}>
              Generate preview
            </Button>
          </form>

          {previewUrl ? (
            <div className="space-y-3">
              <div className="relative aspect-[4/3] max-w-md overflow-hidden rounded-brand-md border border-soft-border bg-white">
                <Image
                  src={previewUrl}
                  alt="Personalization preview"
                  fill
                  className="object-contain"
                  unoptimized
                />
              </div>
              <form action={approveAction} className="space-y-3">
                <input type="hidden" name="previewPublicId" value={previewPublicId ?? ""} />
                <label className="flex items-start gap-2 text-sm text-charcoal">
                  <input type="checkbox" name="previewAck" className="mt-1" required />
                  <span>{PREVIEW_APPROVAL_TEXT}</span>
                </label>
                <Button type="submit" size="sm" variant="secondary" disabled={approvePending}>
                  Confirm preview approval
                </Button>
              </form>
            </div>
          ) : null}
        </div>
      ) : product.isPersonalizable ? (
        <Alert title="Personalization" variant="info">
          Personalization is not available for this variant yet. Try another option or check back soon.
        </Alert>
      ) : null}

      {cartState.error ? (
        <Alert title="Cart" variant="error">
          {cartState.error}
        </Alert>
      ) : null}
      {cartState.ok ? (
        <Alert title="Cart" variant="success">
          {cartState.message ?? "Added to cart."}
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

      <div className="flex flex-wrap gap-3">
        <form action={cartAction}>
          <input type="hidden" name="productId" value={product.id} />
          <input type="hidden" name="variantId" value={selectedVariant?.id ?? ""} />
          <input type="hidden" name="quantity" value="1" />
          {template ? (
            <>
              <input type="hidden" name="templateId" value={template.id} />
              <input type="hidden" name="personalizationJson" value={personalizationJson} />
              <input type="hidden" name="previewPublicId" value={previewPublicId ?? ""} />
              {isPreviewApproved ? (
                <input type="hidden" name="previewApproved" value="true" />
              ) : null}
            </>
          ) : null}
          <Button
            type="submit"
            disabled={
              cartPending ||
              !selectedVariant ||
              (product.isPersonalizable && (!template || !isPreviewApproved || !previewPublicId))
            }
            className="w-full sm:w-auto"
          >
            {product.isPersonalizable && (!isPreviewApproved || !previewPublicId)
              ? "Approve preview to add"
              : cartPending
                ? "Adding…"
                : "Add to cart"}
          </Button>
        </form>

        {product.isPersonalizable && (!isPreviewApproved || !previewPublicId) ? (
          <p className="basis-full text-sm text-muted">
            For personalized gifts: upload your details, generate a preview, confirm approval, then add to cart.
          </p>
        ) : null}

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
