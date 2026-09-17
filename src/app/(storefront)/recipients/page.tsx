import { getActiveRecipients } from "@/features/catalogue/queries";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { TaxonomyCard } from "@/components/catalogue/TaxonomyCard";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { EmptyState } from "@/components/ui/States";
import { buildPageMetadata } from "@/lib/seo";

export const revalidate = 300;

export const metadata = buildPageMetadata({
  title: "Gifts by recipient",
  description: "Personalized gifts for her, him, couples, parents, kids, and friends.",
  path: "/recipients",
});

export default async function RecipientsPage() {
  const recipients = await getActiveRecipients(48);

  return (
    <div>
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Recipients" }]} />
      <section className="container-brand pb-20 pt-4">
        <SectionHeading
          align="left"
          title="Gifts by recipient"
          description="Choose a thoughtful personalized gift for someone special."
        />
        {recipients.length ? (
          <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {recipients.map((item) => (
              <TaxonomyCard key={item.id} item={item} aspect="portrait" />
            ))}
          </div>
        ) : (
          <div className="mt-10">
            <EmptyState
              title="Recipients coming soon"
              description="Recipient collections will appear here once published."
            />
          </div>
        )}
      </section>
    </div>
  );
}
