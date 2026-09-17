"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  moveWishlistToCartAction,
  removeWishlistItemAction,
  type WishlistActionState,
} from "@/app/actions/wishlist";
import { SafeImage } from "@/components/catalogue/SafeImage";
import { Alert } from "@/components/ui/Alert";
import { Button, ButtonLink } from "@/components/ui/Button";

export type WishlistViewItem = {
  id: string;
  name: string;
  slug: string;
  imageUrl: string | null;
  available: boolean;
  isPersonalizable: boolean;
  price: string;
};

const initial: WishlistActionState = {};

export function WishlistView({ items }: { items: WishlistViewItem[] }) {
  const [moveState, moveAction, movePending] = useActionState(moveWishlistToCartAction, initial);
  const [removeState, removeAction, removePending] = useActionState(removeWishlistItemAction, initial);
  const error = moveState.error || removeState.error;
  const message = moveState.message || (removeState.ok ? "Removed from wishlist." : undefined);

  if (items.length === 0) {
    return (
      <div className="rounded-brand-xl border border-soft-border bg-white p-10 text-center">
        <h2 className="font-heading text-2xl text-brand-blue">Your wishlist is empty</h2>
        <p className="mt-3 text-muted">Save gifts you love and move them to cart when ready.</p>
        <ButtonLink href="/shop" className="mt-6">
          Browse shop
        </ButtonLink>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {error ? (
        <Alert title="Wishlist" variant="error">
          {error}
        </Alert>
      ) : null}
      {message ? (
        <Alert title="Wishlist" variant="success">
          {message}
        </Alert>
      ) : null}
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <li
            key={item.id}
            className="flex flex-col rounded-brand-lg border border-soft-border bg-white p-4"
          >
            <Link
              href={`/products/${item.slug}`}
              className="relative mb-3 aspect-square overflow-hidden rounded-brand-md border border-soft-border bg-warm-ivory-deep"
            >
              {item.imageUrl ? (
                <SafeImage src={item.imageUrl} alt={item.name} fill sizes="280px" className="object-cover" />
              ) : null}
            </Link>
            <Link href={`/products/${item.slug}`} className="font-semibold text-charcoal hover:text-brand-blue">
              {item.name}
            </Link>
            <p className="mt-1 text-brand-blue font-semibold">₹{item.price}</p>
            {!item.available ? (
              <span className="mt-2 text-xs font-semibold text-error">Currently unavailable</span>
            ) : null}
            {item.isPersonalizable ? (
              <p className="mt-1 text-xs text-muted">Personalize on the product page before adding to cart.</p>
            ) : null}
            <div className="mt-auto flex flex-wrap gap-2 pt-4">
              <form action={moveAction}>
                <input type="hidden" name="itemId" value={item.id} />
                <Button
                  type="submit"
                  size="sm"
                  disabled={movePending || !item.available || item.isPersonalizable}
                >
                  Move to cart
                </Button>
              </form>
              <form action={removeAction}>
                <input type="hidden" name="itemId" value={item.id} />
                <Button type="submit" variant="ghost" size="sm" disabled={removePending}>
                  Remove
                </Button>
              </form>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
