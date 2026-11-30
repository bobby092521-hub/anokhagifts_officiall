"use client";

import Link from "next/link";
import { useActionState, useMemo, useState } from "react";
import {
  clearCartAction,
  removeCartItemAction,
  updateCartGiftAction,
  updateCartQuantityAction,
  type CartActionState,
} from "@/app/actions/cart";
import { SafeImage } from "@/components/catalogue/SafeImage";
import { Alert } from "@/components/ui/Alert";
import { Button, ButtonLink } from "@/components/ui/Button";
import { TextArea, TextField } from "@/components/ui/FormControls";
import { buildWhatsAppCartOrderUrl } from "@/lib/whatsapp";

export type CartViewData = {
  currency: string;
  itemCount: number;
  subtotal: string;
  priceChanged: boolean;
  giftWrapChargeDefault: string;
  lines: Array<{
    id: string;
    name: string;
    variantName: string;
    slug: string;
    imageUrl: string | null;
    quantity: number;
    giftWrapping: boolean;
    giftMessage: string | null;
    unavailable: boolean;
    unitPrice: string;
    personalizationCharge: string;
    giftWrapCharge: string;
    lineSubtotal: string;
    previewApproved: boolean;
    previousUnitPrice: string;
  }>;
};

const initial: CartActionState = {};

function formatInr(amount: string) {
  return `₹${amount}`;
}

export function CartView({ cart }: { cart: CartViewData }) {
  const [clearConfirm, setClearConfirm] = useState(false);
  const [qtyState, qtyAction, qtyPending] = useActionState(updateCartQuantityAction, initial);
  const [giftState, giftAction, giftPending] = useActionState(updateCartGiftAction, initial);
  const [removeState, removeAction, removePending] = useActionState(removeCartItemAction, initial);
  const [clearState, clearAction, clearPending] = useActionState(clearCartAction, initial);

  const feedback = qtyState.error || giftState.error || removeState.error || clearState.error;
  const success =
    qtyState.ok || giftState.ok || removeState.ok || clearState.ok
      ? qtyState.message || giftState.message || removeState.message || clearState.message
      : undefined;

  const whatsappOrderHref = useMemo(
    () =>
      buildWhatsAppCartOrderUrl({
        subtotalLabel: formatInr(cart.subtotal),
        lines: cart.lines.map((line) => ({
          name: line.name,
          variantName: line.variantName,
          quantity: line.quantity,
          lineSubtotalLabel: formatInr(line.lineSubtotal),
        })),
      }),
    [cart.lines, cart.subtotal],
  );

  if (cart.lines.length === 0) {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-16 text-center">
        <div
          className="flex h-20 w-20 items-center justify-center rounded-full bg-warm-ivory text-brand-blue"
          aria-hidden="true"
        >
          <svg viewBox="0 0 24 24" className="h-10 w-10" fill="none" stroke="currentColor" strokeWidth="1.6">
            <path d="M6 7h15l-1.5 9h-12L6 7Z" strokeLinejoin="round" />
            <path d="M6 7 5 4H2" strokeLinecap="round" />
            <circle cx="9" cy="20" r="1.2" fill="currentColor" stroke="none" />
            <circle cx="17" cy="20" r="1.2" fill="currentColor" stroke="none" />
          </svg>
        </div>
        <h1 className="mt-6 font-heading text-hero text-brand-blue">No items in your cart</h1>
        <p className="mt-3 text-muted">
          Your cart is empty. Add a gift and it will show up here.
        </p>
        <ButtonLink href="/shop" className="mt-8">
          Continue shopping
        </ButtonLink>
        <div className="mt-8 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm font-semibold">
          <Link href="/personalized-gifts" className="text-brand-blue hover:underline">
            Personalized Gifts
          </Link>
          <Link href="/photo-frames" className="text-brand-blue hover:underline">
            Photo Frames
          </Link>
          <Link href="/best-sellers" className="text-brand-blue hover:underline">
            Best Sellers
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="font-heading text-hero text-brand-blue">Your cart</h1>
      <p className="mt-2 text-muted">
        Review your items, then order on WhatsApp. Online checkout is not available.
      </p>
      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_22rem]">
      <div className="space-y-6">
        {cart.priceChanged ? (
          <Alert title="Prices updated" variant="info">
            Some line prices were refreshed to match current catalogue rates.
          </Alert>
        ) : null}
        {feedback ? (
          <Alert title="Cart" variant="error">
            {feedback}
          </Alert>
        ) : null}
        {success ? (
          <Alert title="Cart" variant="success">
            {success}
          </Alert>
        ) : null}

        <ul className="space-y-4">
          {cart.lines.map((line) => {
            const priceChangedLine = line.previousUnitPrice !== line.unitPrice;
            return (
              <li
                key={line.id}
                className="rounded-brand-lg border border-soft-border bg-white p-4 sm:p-5"
              >
                <div className="flex flex-col gap-4 sm:flex-row">
                  <Link
                    href={`/products/${line.slug}`}
                    className="relative h-28 w-full shrink-0 overflow-hidden rounded-brand-md border border-soft-border bg-warm-ivory-deep sm:h-24 sm:w-24"
                  >
                    {line.imageUrl ? (
                      <SafeImage
                        src={line.imageUrl}
                        alt={line.name}
                        fill
                        sizes="96px"
                        className="object-cover"
                      />
                    ) : null}
                  </Link>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <Link
                          href={`/products/${line.slug}`}
                          className="font-semibold text-charcoal hover:text-brand-blue"
                        >
                          {line.name}
                        </Link>
                        <p className="text-sm text-muted">{line.variantName}</p>
                      </div>
                      {line.unavailable ? (
                        <span className="rounded-full bg-error/10 px-3 py-1 text-xs font-semibold text-error">
                          Unavailable
                        </span>
                      ) : null}
                    </div>

                    {priceChangedLine ? (
                      <p className="mt-2 text-sm text-brand-gold">
                        Price changed from {formatInr(line.previousUnitPrice)} to{" "}
                        {formatInr(line.unitPrice)}
                      </p>
                    ) : null}

                    <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-muted">
                      <span>Unit {formatInr(line.unitPrice)}</span>
                      {Number(line.personalizationCharge) > 0 ? (
                        <span>+ Personalization {formatInr(line.personalizationCharge)}</span>
                      ) : null}
                      {line.giftWrapping ? (
                        <span>+ Gift wrap {formatInr(line.giftWrapCharge)}</span>
                      ) : null}
                    </div>

                    <form action={qtyAction} className="mt-4 flex flex-wrap items-end gap-3">
                      <input type="hidden" name="itemId" value={line.id} />
                      <TextField
                        label="Qty"
                        name="quantity"
                        type="number"
                        min={1}
                        max={20}
                        defaultValue={line.quantity}
                        className="max-w-24"
                      />
                      <Button type="submit" variant="outline" size="sm" disabled={qtyPending}>
                        Update
                      </Button>
                    </form>

                    <form action={giftAction} className="mt-4 space-y-3 rounded-brand-md bg-warm-ivory-deep/60 p-3">
                      <input type="hidden" name="itemId" value={line.id} />
                      <label className="flex items-center gap-2 text-sm font-semibold text-charcoal">
                        <input
                          type="checkbox"
                          name="giftWrapping"
                          defaultChecked={line.giftWrapping}
                          className="h-4 w-4"
                        />
                        Gift wrap (+{formatInr(cart.giftWrapChargeDefault)})
                      </label>
                      <TextArea
                        label="Gift message"
                        name="giftMessage"
                        defaultValue={line.giftMessage ?? ""}
                        maxLength={500}
                        rows={2}
                      />
                      <Button type="submit" variant="ghost" size="sm" disabled={giftPending}>
                        Save gift options
                      </Button>
                    </form>

                    <form action={removeAction} className="mt-3">
                      <input type="hidden" name="itemId" value={line.id} />
                      <Button type="submit" variant="ghost" size="sm" disabled={removePending}>
                        Remove
                      </Button>
                    </form>
                  </div>
                  <p className="text-right font-semibold text-brand-blue sm:min-w-[5rem]">
                    {formatInr(line.lineSubtotal)}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>

        <div className="flex flex-wrap gap-3">
          {!clearConfirm ? (
            <Button type="button" variant="outline" size="sm" onClick={() => setClearConfirm(true)}>
              Clear cart
            </Button>
          ) : (
            <form action={clearAction} className="flex flex-wrap items-center gap-2">
              <span className="text-sm text-muted">Remove all items?</span>
              <Button type="submit" variant="secondary" size="sm" disabled={clearPending}>
                Yes, clear
              </Button>
              <Button type="button" variant="ghost" size="sm" onClick={() => setClearConfirm(false)}>
                Cancel
              </Button>
            </form>
          )}
        </div>
      </div>

      <aside className="h-fit rounded-brand-xl border border-soft-border bg-white p-6">
        <h2 className="font-heading text-xl text-charcoal">Order summary</h2>
        <p className="mt-2 text-sm text-muted">{cart.itemCount} item(s)</p>
        <div className="mt-4 flex justify-between border-t border-soft-border pt-4 text-lg font-semibold">
          <span>Subtotal</span>
          <span className="text-brand-blue">{formatInr(cart.subtotal)}</span>
        </div>
        <p className="mt-2 text-xs text-muted">
          Tap Order on WhatsApp to send this cart to Anokha Gifts.
        </p>
        <a
          href={whatsappOrderHref}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-tap mt-6 inline-flex w-full items-center justify-center whitespace-nowrap rounded-full bg-[#25D366] px-4 py-3 text-center text-sm font-semibold leading-none tracking-normal text-white transition hover:bg-[#1EBE57]"
        >
          Order on WhatsApp
        </a>
        <ButtonLink
          href="/shop"
          variant="outline"
          className="mt-3 w-full whitespace-nowrap px-4 py-3 text-center text-sm leading-none tracking-normal"
        >
          Continue shopping
        </ButtonLink>
      </aside>
      </div>
    </div>
  );
}
