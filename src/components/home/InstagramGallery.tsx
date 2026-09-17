import Image from "next/image";
import { GALLERY_PLACEHOLDERS } from "@/lib/mock-data";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function InstagramGallery() {
  return (
    <section
      className="container-brand py-16 md:py-20"
      aria-labelledby="gallery-heading"
    >
      <SectionHeading
        id="gallery-heading"
        eyebrow="Community"
        title="Instagram Gallery"
        description="Placeholder visuals for a future social gallery. No third-party assets copied."
      />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        {GALLERY_PLACEHOLDERS.map((src, index) => (
          <div
            key={src}
            className="relative aspect-square overflow-hidden rounded-brand-md border border-soft-border"
          >
            <Image
              src={src}
              alt={`Anokha Gift gallery placeholder ${index + 1}`}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 45vw, 16vw"
            />
          </div>
        ))}
      </div>
    </section>
  );
}
