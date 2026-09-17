import Image from "next/image";
import Link from "next/link";
import type { Category } from "@/lib/mock-data";

export function CategoryCard({ category }: { category: Category }) {
  return (
    <Link
      href={category.href}
      className="group relative block overflow-hidden rounded-brand-lg border border-soft-border bg-surface shadow-brand-sm transition duration-300 hover:-translate-y-1 hover:shadow-brand-md"
    >
      <div className="relative aspect-[4/5]">
        <Image
          src={category.image}
          alt={`${category.name} category`}
          fill
          className="object-cover transition duration-500 group-hover:scale-[1.04]"
          sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 16vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-surface-deep/80 via-surface-deep/20 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-4 text-white">
          <h3 className="font-heading text-xl">{category.name}</h3>
          <p className="mt-1 text-sm text-white/85">{category.description}</p>
        </div>
      </div>
    </Link>
  );
}
