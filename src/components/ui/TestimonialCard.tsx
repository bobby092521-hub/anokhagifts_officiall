import type { Testimonial } from "@/lib/mock-data";

export function TestimonialCard({ testimonial }: { testimonial: Testimonial }) {
  return (
    <blockquote className="flex h-full min-h-[16.5rem] flex-col rounded-brand-lg border border-soft-border bg-surface p-6 shadow-brand-sm">
      <div className="mb-4 flex items-center justify-between gap-3">
        <p className="text-brand-gold" aria-label={`${testimonial.rating} star rating`}>
          {"★".repeat(testimonial.rating)}
          <span className="text-soft-border">{"★".repeat(Math.max(0, 5 - testimonial.rating))}</span>
        </p>
      </div>
      <p className="flex-1 text-base leading-relaxed text-charcoal md:text-lg">
        “{testimonial.quote}”
      </p>
      <footer className="mt-6 border-t border-soft-border pt-4">
        <cite className="not-italic">
          <span className="font-semibold text-brand-blue">{testimonial.name}</span>
          <span className="mt-1 block text-sm text-muted">{testimonial.location}</span>
        </cite>
      </footer>
    </blockquote>
  );
}
