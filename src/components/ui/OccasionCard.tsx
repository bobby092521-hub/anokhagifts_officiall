import Image from "next/image";
import Link from "next/link";
import type { Occasion } from "@/lib/mock-data";

export function OccasionCard({ occasion }: { occasion: Occasion }) {
  return (
    <Link
      href={occasion.href}
      className="group block overflow-hidden rounded-brand-lg border border-soft-border bg-surface text-center shadow-brand-sm transition hover:-translate-y-1 hover:shadow-brand-md"
    >
      <div className="relative aspect-square">
        <Image
          src={occasion.image}
          alt={`${occasion.name} gifts`}
          fill
          className="object-cover transition duration-500 group-hover:scale-105"
          sizes="(max-width: 768px) 45vw, 16vw"
        />
      </div>
      <div className="p-4">
        <h3 className="font-heading text-xl text-brand-blue">{occasion.name}</h3>
      </div>
    </Link>
  );
}
