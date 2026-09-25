import Link from "next/link";
import type { CatalogueTaxonomyItem } from "@/features/catalogue/types";
import { SafeImage } from "@/components/catalogue/SafeImage";
import { cn } from "@/lib/utils";

export function TaxonomyCard({
  item,
  aspect = "portrait",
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
          "relative w-full overflow-hidden bg-warm-ivory-deep",
          // Taller responsive frame so portrait product shots are not clipped
          aspect === "square"
            ? "aspect-square min-h-[9.5rem] sm:min-h-[11rem]"
            : "aspect-[3/4] min-h-[11rem] sm:min-h-[13rem] lg:min-h-[14.5rem]",
        )}
      >
        <SafeImage
          src={item.imageUrl}
          alt={item.name}
          fill
          sizes="(max-width: 768px) 45vw, (max-width: 1280px) 20vw, 16vw"
          className="object-contain object-center p-2 sm:p-2.5 transition duration-500 group-hover:scale-[1.03]"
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
