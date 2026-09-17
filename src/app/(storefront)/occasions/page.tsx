import { getActiveOccasions } from "@/features/catalogue/queries";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { TaxonomyCard } from "@/components/catalogue/TaxonomyCard";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { EmptyState } from "@/components/ui/States";
import { buildPageMetadata } from "@/lib/seo";

export const revalidate = 300;

export const metadata = buildPageMetadata({
  title: "Gifts by occasion",
  description: "Find personalized gifts for birthdays, weddings, anniversaries, and festive celebrations.",
  path: "/occasions",
});

export default async function OccasionsPage() {
  const occasions = await getActiveOccasions(48);

  return (
    <div>
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Occasions" }]} />
      <section className="container-brand pb-20 pt-4">
        <SectionHeading
          align="left"
          title="Shop by occasion"
          description="Celebrate every milestone with a gift made uniquely Anokha."
        />
        {occasions.length ? (
          <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {occasions.map((item) => (
              <TaxonomyCard key={item.id} item={item} />
            ))}
          </div>
        ) : (
          <div className="mt-10">
            <EmptyState
              title="Occasions coming soon"
              description="Celebration categories will appear here once published."
            />
          </div>
        )}
      </section>
    </div>
  );
}
