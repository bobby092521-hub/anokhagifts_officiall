import { TESTIMONIALS } from "@/lib/mock-data";
import { TestimonialsSlider } from "@/components/home/TestimonialsSlider";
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
          eyebrow="Happy customers"
          title="Customer Testimonials"
          description="Real gifting moments from customers across India — frames, mugs, cushions aur zyada."
        />
        <div className="mt-10">
          <TestimonialsSlider items={TESTIMONIALS} />
        </div>
      </div>
    </section>
  );
}
