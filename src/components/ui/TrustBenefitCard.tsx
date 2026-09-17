import type { TrustBenefit } from "@/lib/mock-data";

const icons: Record<TrustBenefit["icon"], string> = {
  personalize: "✎",
  print: "◆",
  secure: "⌂",
  delivery: "⇢",
  support: "♡",
};

export function TrustBenefitCard({ benefit }: { benefit: TrustBenefit }) {
  return (
    <article className="h-full rounded-brand-lg border border-soft-border bg-surface/90 p-6 shadow-brand-sm">
      <div
        aria-hidden
        className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-brand-emerald/10 text-xl text-brand-emerald"
      >
        {icons[benefit.icon]}
      </div>
      <h3 className="font-heading text-xl text-brand-blue">{benefit.title}</h3>
      <p className="mt-2 text-sm text-muted md:text-base">{benefit.description}</p>
    </article>
  );
}
