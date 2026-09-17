import { TESTIMONIALS } from "@/lib/mock-data";
import { TestimonialCard } from "@/components/ui/TestimonialCard";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function Testimonials() {
  return (
    <section
      className="bg-surface-soft/80 py-16 md:py-20"
      aria-labelledby="testimonials-heading"
    >
      <div className="container-brand">
        <SectionHeading
          id="testimonials-heading"
          eyebrow="Social proof"
          title="Customer Testimonials"
          description="Clearly marked mock quotes for Phase 1 UI review. Real reviews arrive later."
        />
        <div className="grid gap-4 md:grid-cols-3">
          {TESTIMONIALS.map((testimonial) => (
            <TestimonialCard key={testimonial.id} testimonial={testimonial} />
          ))}
        </div>
      </div>
    </section>
  );
}
