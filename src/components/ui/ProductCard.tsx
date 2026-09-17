"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { Product } from "@/lib/mock-data";
import { formatINR, cn } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";

export function ProductCard({ product }: { product: Product }) {
  const [wishlisted, setWishlisted] = useState(false);
  const discount = Math.round(
    ((product.originalPrice - product.price) / product.originalPrice) * 100,
  );

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-brand-lg border border-soft-border bg-surface shadow-brand-sm transition duration-300 hover:-translate-y-1 hover:shadow-brand-md">
      <div className="relative aspect-[4/5] overflow-hidden bg-warm-ivory-deep">
        <Image
          src={product.image}
          alt={`${product.name} product preview`}
          fill
          className="object-cover transition duration-500 group-hover:scale-[1.03]"
          sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
        />
        <div className="absolute left-3 top-3 flex flex-col gap-2">
          <Badge variant="discount">-{discount}%</Badge>
          {product.personalizable ? (
            <Badge variant="emerald">Personalizable</Badge>
          ) : null}
        </div>
        <div className="absolute right-3 top-3 flex flex-col gap-2">
          <button
            type="button"
            aria-label={
              wishlisted
                ? `Remove ${product.name} from wishlist`
                : `Add ${product.name} to wishlist`
            }
            aria-pressed={wishlisted}
            onClick={() => setWishlisted((value) => !value)}
            className={cn(
              "btn-tap inline-flex w-11 items-center justify-center rounded-full border border-soft-border bg-white/95 text-lg shadow-brand-sm",
              wishlisted ? "text-error" : "text-charcoal",
            )}
          >
            {wishlisted ? "♥" : "♡"}
          </button>
          <button
            type="button"
            aria-label={`Quick view ${product.name} (coming soon)`}
            className="btn-tap inline-flex w-11 items-center justify-center rounded-full border border-soft-border bg-white/95 text-sm font-semibold text-charcoal shadow-brand-sm"
          >
            QV
          </button>
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted">
          {product.category}
        </p>
        <h3 className="font-heading text-product-title text-charcoal">
          <Link
            href="/best-sellers"
            className="transition hover:text-brand-blue"
          >
            {product.name}
          </Link>
        </h3>
        <p className="text-sm text-muted" aria-label={`Rated ${product.rating} out of 5`}>
          ★ {product.rating.toFixed(1)} · {product.reviewCount} reviews
        </p>
        <div className="mt-auto flex items-baseline gap-2 pt-2">
          <span className="text-lg font-semibold text-brand-blue">
            {formatINR(product.price)}
          </span>
          <span className="text-sm text-muted line-through">
            {formatINR(product.originalPrice)}
          </span>
        </div>
      </div>
    </article>
  );
}
