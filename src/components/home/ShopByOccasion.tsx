import type { CatalogueTaxonomyItem } from "@/features/catalogue/types";
import { TaxonomyCard } from "@/components/catalogue/TaxonomyCard";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function ShopByOccasion({ occasions }: { occasions: CatalogueTaxonomyItem[] }) {
  if (!occasions.length) return null;

  return (
    <section
      className="bg-surface-soft/70 py-16 md:py-20"
      aria-labelledby="occasion-heading"
    >
      <div className="container-brand">
        <SectionHeading
          id="occasion-heading"
          eyebrow="Celebrate"
          title="Shop by Occasion"
          description="Find the right gift for birthdays, anniversaries, weddings and festive moments."
        />
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {occasions.map((occasion) => (
            <TaxonomyCard key={occasion.id} item={occasion} />
          ))}
        </div>
      </div>
    </section>
  );
}
