import Link from "next/link";
import type { CatalogueTaxonomyItem } from "@/features/catalogue/types";
import { SafeImage } from "@/components/catalogue/SafeImage";
import { cn } from "@/lib/utils";

export function TaxonomyCard({
  item,
  aspect = "square",
}: {
  item: CatalogueTaxonomyItem;
  aspect?: "square" | "portrait";
}) {
  return (
    <Link
      href={item.href}
      className="group flex h-full flex-col overflow-hidden rounded-brand-lg border border-soft-border bg-white shadow-brand-sm transition duration-300 hover:-translate-y-1 hover:border-brand-blue/25 hover:shadow-brand-md"
    >
      <div
        className={cn(
          "relative overflow-hidden bg-warm-ivory-deep",
          aspect === "portrait" ? "aspect-[4/5]" : "aspect-[5/4]",
        )}
      >
        <SafeImage
          src={item.imageUrl}
          alt={item.name}
          fill
          sizes="(max-width: 768px) 45vw, 16vw"
          className="object-cover transition duration-500 group-hover:scale-[1.04]"
        />
      </div>

      <div className="flex flex-1 flex-col gap-1.5 border-t border-soft-border bg-white px-3 py-3 sm:px-3.5 sm:py-3.5">
        <h3 className="font-heading text-lg leading-snug text-brand-blue sm:text-xl">
          {item.name}
        </h3>
        {item.description ? (
          <p className="line-clamp-2 text-xs leading-relaxed text-muted sm:text-sm">
            {item.description}
          </p>
        ) : null}
        <span className="mt-auto pt-1 text-xs font-semibold text-brand-emerald transition group-hover:text-brand-blue">
          Shop now →
        </span>
      </div>
    </Link>
  );
}
