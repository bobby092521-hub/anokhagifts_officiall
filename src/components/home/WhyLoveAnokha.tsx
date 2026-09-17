import { TRUST_BENEFITS } from "@/lib/mock-data";
import { TrustBenefitCard } from "@/components/ui/TrustBenefitCard";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function WhyLoveAnokha() {
  return (
    <section className="container-brand py-16 md:py-20" aria-labelledby="why-heading">
      <SectionHeading
        id="why-heading"
        eyebrow="Our promise"
        title="Why Customers Will Love Anokha Gift"
        description="Premium presentation, guided personalization and trustworthy fulfilment foundations."
      />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        {TRUST_BENEFITS.map((benefit) => (
          <TrustBenefitCard key={benefit.id} benefit={benefit} />
        ))}
      </div>
    </section>
  );
}
