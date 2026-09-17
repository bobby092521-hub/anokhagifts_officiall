import { PROCESS_STEPS } from "@/lib/mock-data";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function CreateYourGift() {
  return (
    <section className="py-16 md:py-20" aria-labelledby="process-heading">
      <div className="container-brand">
        <SectionHeading
          id="process-heading"
          eyebrow="How it works"
          title="Create Your Gift"
          description="A simple personalization journey from inspiration to delivery."
        />
        <ol className="grid gap-4 md:grid-cols-5">
          {PROCESS_STEPS.map((step) => (
            <li
              key={step.id}
              className="relative rounded-brand-lg border border-soft-border bg-surface p-5 shadow-brand-sm"
            >
              <span className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-full bg-brand-gold font-semibold text-white">
                {step.step}
              </span>
              <h3 className="font-heading text-xl text-brand-blue">{step.title}</h3>
              <p className="mt-2 text-sm text-muted">{step.description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
