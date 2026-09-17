import type { CatalogueTaxonomyItem } from "@/features/catalogue/types";
import { TaxonomyCard } from "@/components/catalogue/TaxonomyCard";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function GiftsByRecipient({ recipients }: { recipients: CatalogueTaxonomyItem[] }) {
  if (!recipients.length) return null;

  return (
    <section
      className="bg-warm-ivory-deep/50 py-16 md:py-20"
      aria-labelledby="recipient-heading"
    >
      <div className="container-brand">
        <SectionHeading
          id="recipient-heading"
          eyebrow="For someone special"
          title="Gifts by Recipient"
          description="Thoughtful picks for her, him, couples, parents, kids and friends."
        />
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {recipients.map((recipient) => (
            <TaxonomyCard key={recipient.id} item={recipient} aspect="portrait" />
          ))}
        </div>
      </div>
    </section>
  );
}
