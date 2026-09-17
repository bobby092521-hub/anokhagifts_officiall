import type { CatalogueTaxonomyItem } from "@/features/catalogue/types";
import { TaxonomyCard } from "@/components/catalogue/TaxonomyCard";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function ShopByCategory({ categories }: { categories: CatalogueTaxonomyItem[] }) {
  if (!categories.length) return null;

  return (
    <section
      className="container-brand py-16 md:py-20"
      aria-labelledby="category-heading"
    >
      <SectionHeading
        id="category-heading"
        eyebrow="Collections"
        title="Shop by Category"
        description="Browse signature Anokha Gift categories designed for personalization and celebration."
      />
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
        {categories.map((category) => (
          <TaxonomyCard key={category.id} item={category} />
        ))}
      </div>
    </section>
  );
}
