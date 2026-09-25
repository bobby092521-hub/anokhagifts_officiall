import Link from "next/link";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { InstagramFeedItem } from "@/lib/instagram/feed";

export function InstagramGallery({
  items,
  profileUrl,
  username,
}: {
  items: InstagramFeedItem[];
  profileUrl: string;
  username: string;
}) {
  const handle = username.replace(/^@/, "");

  return (
    <section
      className="container-brand py-16 md:py-20"
      aria-labelledby="gallery-heading"
    >
      <SectionHeading
        id="gallery-heading"
        eyebrow="Community"
        title="Instagram Gallery"
        description={`Latest from @${handle} — tap any post to open on Instagram.`}
      />

      {items.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
          {items.map((item, index) => (
            <a
              key={item.id}
              href={item.permalink}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative aspect-square overflow-hidden rounded-brand-md border border-soft-border bg-surface"
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- local /api/media URLs + Instagram CDN fallbacks */}
              <img
                src={item.imageUrl}
                alt={item.caption?.slice(0, 120) || `Instagram post ${index + 1}`}
                className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                loading={index < 3 ? "eager" : "lazy"}
              />
              <span className="pointer-events-none absolute inset-0 bg-brand-blue/0 transition group-hover:bg-brand-blue/15" />
            </a>
          ))}
        </div>
      ) : (
        <div className="rounded-brand-lg border border-dashed border-soft-border bg-surface px-6 py-12 text-center">
          <p className="text-sm text-muted">
            Gallery posts will appear here once Instagram sync completes.
          </p>
        </div>
      )}

      <div className="mt-8 flex justify-center">
        <Link
          href={profileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-brand-md border border-brand-blue/20 bg-white px-5 py-2.5 text-sm font-semibold text-brand-blue transition hover:border-brand-pink hover:text-brand-pink"
        >
          Follow @{handle} on Instagram
        </Link>
      </div>
    </section>
  );
}
