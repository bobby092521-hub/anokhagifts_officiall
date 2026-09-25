"use client";

import { useEffect, useState } from "react";
import type { Testimonial } from "@/lib/mock-data";
import { TestimonialCard } from "@/components/ui/TestimonialCard";
import { cn } from "@/lib/utils";

const AUTO_MS = 4500;
const TRANSITION_MS = 700;

function useVisibleCount() {
  const [count, setCount] = useState(3);

  useEffect(() => {
    const update = () => {
      const width = window.innerWidth;
      if (width < 768) setCount(1);
      else if (width < 1024) setCount(2);
      else setCount(3);
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  return count;
}

export function TestimonialsSlider({ items }: { items: Testimonial[] }) {
  const visible = useVisibleCount();
  const maxIndex = Math.max(0, items.length - visible);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    setIndex((current) => Math.min(current, maxIndex));
  }, [maxIndex]);

  useEffect(() => {
    if (paused || maxIndex === 0) return;
    const timer = window.setInterval(() => {
      setIndex((current) => (current >= maxIndex ? 0 : current + 1));
    }, AUTO_MS);
    return () => window.clearInterval(timer);
  }, [paused, maxIndex]);

  const pageCount = maxIndex + 1;
  const slidePercent = 100 / visible;

  return (
    <div
      className="relative"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setPaused(false);
        }
      }}
    >
      <div className="overflow-hidden">
        <div
          className="flex ease-in-out"
          style={{
            transform: `translateX(-${index * slidePercent}%)`,
            transitionDuration: `${TRANSITION_MS}ms`,
            transitionProperty: "transform",
          }}
        >
          {items.map((testimonial) => (
            <div
              key={testimonial.id}
              className="shrink-0 px-2"
              style={{ width: `${slidePercent}%` }}
            >
              <TestimonialCard testimonial={testimonial} />
            </div>
          ))}
        </div>
      </div>

      <div className="mt-8 flex items-center justify-center gap-3">
        <button
          type="button"
          aria-label="Previous testimonials"
          className="btn-tap inline-flex h-10 w-10 items-center justify-center rounded-full border border-soft-border bg-white text-lg text-brand-blue shadow-brand-sm transition hover:border-brand-gold"
          onClick={() => setIndex((current) => (current <= 0 ? maxIndex : current - 1))}
        >
          ‹
        </button>
        <div className="flex flex-wrap items-center justify-center gap-2">
          {Array.from({ length: pageCount }, (_, page) => (
            <button
              key={page}
              type="button"
              aria-label={`Go to testimonials group ${page + 1}`}
              aria-current={page === index ? "true" : undefined}
              className={cn(
                "h-2.5 rounded-full transition-all duration-500",
                page === index
                  ? "w-8 bg-brand-blue"
                  : "w-2.5 bg-brand-blue/25 hover:bg-brand-blue/50",
              )}
              onClick={() => setIndex(page)}
            />
          ))}
        </div>
        <button
          type="button"
          aria-label="Next testimonials"
          className="btn-tap inline-flex h-10 w-10 items-center justify-center rounded-full border border-soft-border bg-white text-lg text-brand-blue shadow-brand-sm transition hover:border-brand-gold"
          onClick={() => setIndex((current) => (current >= maxIndex ? 0 : current + 1))}
        >
          ›
        </button>
      </div>
    </div>
  );
}
