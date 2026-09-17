import Image from "next/image";
import Link from "next/link";
import type { Recipient } from "@/lib/mock-data";

export function RecipientCard({ recipient }: { recipient: Recipient }) {
  return (
    <Link
      href={recipient.href}
      className="group relative block overflow-hidden rounded-brand-xl border border-soft-border"
    >
      <div className="relative aspect-[3/4]">
        <Image
          src={recipient.image}
          alt={`Gifts ${recipient.name.toLowerCase()}`}
          fill
          className="object-cover transition duration-500 group-hover:scale-105"
          sizes="(max-width: 768px) 45vw, 16vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-brand-blue/80 to-transparent" />
        <h3 className="absolute inset-x-0 bottom-0 p-4 font-heading text-2xl text-white">
          {recipient.name}
        </h3>
      </div>
    </Link>
  );
}
