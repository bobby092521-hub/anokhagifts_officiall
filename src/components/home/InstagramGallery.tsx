import Link from "next/link";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { InstagramFeedItem } from "@/features/content/types";

export function InstagramGallery({
  items,
  profileUrl,
  username,
}: {
  items: InstagramFeedItem[];
  profileUrl: string;
  username: string;
}) {
  const handle = username.replace(/^@/, "") || "anokhagifts";
  const href = profileUrl || `https://www.instagram.com/${handle}/`;

  return (
    <section
      className="bg-[radial-gradient(circle_at_top,_#fffaf3_0%,_#f7f1e8_55%,_#f3ebe1_100%)] py-16 md:py-20"
      aria-labelledby="gallery-heading"
    >
      <div className="container-brand">
        <SectionHeading
          id="gallery-heading"
          eyebrow="Community"
          title="Instagram Gallery"
          description={`Latest from @${handle} — tap any post to open on Instagram.`}
        />

        {items.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-6">
            {items.slice(0, 6).map((item, index) => (
              <a
                key={item.id}
                href={item.permalink || href}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative aspect-square overflow-hidden rounded-2xl border border-soft-border/70 bg-white shadow-sm"
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- local /api/media URLs + Instagram CDN fallbacks */}
                <img
                  src={item.imageUrl}
                  alt={
                    item.caption?.slice(0, 120) ||
                    `Instagram post ${index + 1} from @${handle}`
                  }
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                  loading={index < 3 ? "eager" : "lazy"}
                />
                <span className="pointer-events-none absolute inset-0 bg-brand-blue/0 transition group-hover:bg-brand-blue/10" />
              </a>
            ))}
          </div>
        ) : (
          <div className="rounded-brand-lg border border-dashed border-soft-border bg-white/80 px-6 py-12 text-center">
            <p className="text-sm text-muted">
              Gallery posts will appear here once Instagram sync completes.
            </p>
          </div>
        )}

        <div className="mt-8 flex justify-center">
          <Link
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-soft-border bg-white px-5 py-2.5 text-sm font-semibold text-brand-blue shadow-sm transition hover:border-brand-blue/40 hover:text-brand-pink"
          >
            Follow @{handle} on Instagram
          </Link>
        </div>
      </div>
    </section>
  );
}
