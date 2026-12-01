"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect, useMemo, useState } from "react";
import type { ProductDetailData } from "@/features/catalogue/types";
import type { StorefrontPersonalizationTemplate } from "@/lib/personalization/template";
import { addToCartAction, type CartActionState } from "@/app/actions/cart";
import { addToWishlistAction, type WishlistActionState } from "@/app/actions/wishlist";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { SelectField, TextArea, TextField } from "@/components/ui/FormControls";
import { buildWhatsAppBuyUrl } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

type Props = {
  product: ProductDetailData;
  isLoggedIn: boolean;
  templatesByVariant: Record<string, StorefrontPersonalizationTemplate | null>;
};

const cartInitial: CartActionState = {};
const wishInitial: WishlistActionState = {};

export function ProductDetailPanel({ product, isLoggedIn, templatesByVariant }: Props) {
  const router = useRouter();
  const [variantId, setVariantId] = useState(product.variants[0]?.id ?? "");
  const [quantity, setQuantity] = useState(1);
  const [extraFields, setExtraFields] = useState<Record<string, string>>({});

  const [cartState, cartAction, cartPending] = useActionState(addToCartAction, cartInitial);
  const [wishState, wishAction, wishPending] = useActionState(addToWishlistAction, wishInitial);

  const selectedVariant = useMemo(
    () => product.variants.find((v) => v.id === variantId) ?? product.variants[0],
    [product.variants, variantId],
  );

  const template = variantId ? templatesByVariant[variantId] ?? null : null;
  const displayPrice = selectedVariant?.price ?? product.price;
  const displayCompare = selectedVariant?.compareAtPrice ?? product.compareAtPrice;

  const buyNowHref = useMemo(() => {
    const productUrl = product.slug
      ? `https://anokhagifts.netlify.app/products/${product.slug}`
      : null;
    return buildWhatsAppBuyUrl({
      productName: product.name,
      variantName: selectedVariant?.name ?? null,
      quantity,
      priceLabel: displayPrice?.formatted ?? null,
      productUrl,
      needsPhotos: product.isPersonalizable,
    });
  }, [
    product.name,
    product.slug,
    product.isPersonalizable,
    selectedVariant?.name,
    quantity,
    displayPrice?.formatted,
  ]);

  const personalizationJson = useMemo(
    () => JSON.stringify({ ...extraFields }),
    [extraFields],
  );

  useEffect(() => {
    if (cartState.ok && cartState.redirectTo) {
      router.push(cartState.redirectTo);
    }
  }, [cartState.ok, cartState.redirectTo, router]);

  const setField = (code: string, value: string) => {
    setExtraFields((prev) => ({ ...prev, [code]: value }));
  };

  const canAddToCart = Boolean(selectedVariant?.id) && !cartPending;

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
        <div className="space-y-3 rounded-brand-lg border border-soft-border bg-warm-ivory-deep/40 p-4">
          <div>
            <h2 className="font-heading text-lg text-charcoal">Personalization</h2>
            <p className="mt-1 text-sm text-muted">
              Share your photos on WhatsApp after you order. No upload needed on the website.
            </p>
          </div>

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
          {cartState.message ?? "Added to cart."} Open your cart to order on WhatsApp.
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
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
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
              disabled={!canAddToCart}
              className="w-full uppercase tracking-wide sm:w-auto sm:min-w-[16rem]"
            >
              {cartPending ? "Adding…" : "Add to cart"}
            </Button>
          </form>
          <a
            href={selectedVariant ? buyNowHref : undefined}
            target="_blank"
            rel="noopener noreferrer"
            aria-disabled={!selectedVariant}
            className={cn(
              "btn-tap inline-flex w-full items-center justify-center rounded-full bg-[#25D366] px-6 py-3 text-sm font-semibold uppercase tracking-wide text-white transition hover:bg-[#1EBE57] sm:w-auto sm:min-w-[16rem]",
              !selectedVariant && "pointer-events-none opacity-50",
            )}
          >
            Buy Now On WhatsApp
          </a>
        </div>

        {!selectedVariant ? (
          <p className="text-sm text-red-700">
            This product is not ready for purchase yet. Please try another item or contact support.
          </p>
        ) : null}

        <p className="text-xs text-muted">
          Tap Buy Now On WhatsApp to order
          {product.isPersonalizable ? " and share your photos there" : ""}. You can also add to
          cart first, then order from cart.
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
