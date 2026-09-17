import { Breadcrumbs, type Crumb } from "@/components/layout/Breadcrumbs";
import { ButtonLink } from "@/components/ui/Button";

export function ComingSoon({
  title,
  description = "This page is intentionally reserved for a later phase. The Phase 1 UI foundation is complete and catalogue, checkout and account workflows will connect here next.",
  crumbs,
}: {
  title: string;
  description?: string;
  crumbs?: Crumb[];
}) {
  const breadcrumbItems: Crumb[] = crumbs ?? [
    { label: "Home", href: "/" },
    { label: title },
  ];

  return (
    <div>
      <Breadcrumbs items={breadcrumbItems} />
      <section className="container-brand pb-20 pt-6">
        <div className="overflow-hidden rounded-brand-xl border border-soft-border bg-gradient-to-br from-warm-ivory via-white to-warm-ivory-deep px-6 py-16 shadow-brand-md md:px-12">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-gold">
            Coming in a later phase
          </p>
          <h1 className="mt-4 max-w-3xl font-heading text-hero text-brand-blue">
            {title}
          </h1>
          <p className="mt-5 max-w-2xl text-base text-muted md:text-lg">
            {description}
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/">Back to homepage</ButtonLink>
            <ButtonLink href="/personalized-gifts" variant="outline">
              Explore personalized gifts
            </ButtonLink>
          </div>
        </div>
      </section>
    </div>
  );
}
