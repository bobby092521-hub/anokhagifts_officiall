"use client";

import Link from "next/link";
import type { ProductCardData } from "@/features/catalogue/types";
import { Badge } from "@/components/ui/Badge";
import { SafeImage } from "@/components/catalogue/SafeImage";

export function ProductCard({ product }: { product: ProductCardData }) {
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-brand-lg border border-soft-border bg-surface shadow-brand-sm transition duration-300 hover:-translate-y-1 hover:shadow-brand-md">
      <div className="relative aspect-[4/5] overflow-hidden bg-warm-ivory-deep">
        <Link href={product.href} className="absolute inset-0 z-[1]" aria-label={`View ${product.name}`}>
          <span className="sr-only">{product.name}</span>
        </Link>
        <SafeImage
          src={product.imageUrl}
          alt={product.imageAlt}
          fill
          sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="transition duration-500 group-hover:scale-[1.03]"
        />
        <div className="pointer-events-none absolute left-3 top-3 z-[2] hidden flex-col gap-2 md:flex">
          {product.discountPercent ? (
            <Badge variant="discount">-{product.discountPercent}%</Badge>
          ) : null}
          {product.isPersonalizable ? (
            <Badge variant="emerald">Personalizable</Badge>
          ) : null}
          {product.isMadeToOrder ? <Badge variant="blue">Made to order</Badge> : null}
          {product.isBestseller ? <Badge variant="gold">Best seller</Badge> : null}
          {product.isNewArrival ? <Badge variant="purple">New</Badge> : null}
        </div>
        <div className="absolute right-3 top-3 z-[2] hidden flex-col gap-2 md:flex">
          <Link
            href={product.href}
            aria-label={`View ${product.name}`}
            className="btn-tap inline-flex w-11 items-center justify-center rounded-full border border-soft-border bg-white/95 text-sm font-semibold text-charcoal shadow-sm"
          >
            View
          </Link>
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        {product.categoryName ? (
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">
            {product.categoryName}
          </p>
        ) : null}
        <h3 className="font-heading text-product-title text-charcoal">
          <Link href={product.href} className="transition hover:text-brand-blue">
            {product.name}
          </Link>
        </h3>
        {product.variantCount > 1 ? (
          <p className="text-sm text-muted">{product.variantCount} variants</p>
        ) : null}
        <div className="mt-auto flex flex-wrap items-baseline gap-2 pt-2">
          <span className="text-lg font-semibold text-brand-blue" aria-label={`Price ${product.price.formatted}`}>
            {product.price.formatted}
          </span>
          {product.compareAtPrice && product.discountPercent ? (
            <span className="text-sm text-muted line-through" aria-label={`Was ${product.compareAtPrice.formatted}`}>
              {product.compareAtPrice.formatted}
            </span>
          ) : null}
        </div>
      </div>
    </article>
  );
}
