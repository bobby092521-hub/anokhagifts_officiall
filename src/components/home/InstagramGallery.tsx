import Link from "next/link";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { InstagramFeedItem } from "@/features/content/types";

const INSTAGRAM_REELS = [
  { id: "Dd2y-nIS2pp", title: "Anokha Gifts Instagram Reel 1" },
  { id: "Dda5vA8t1q9", title: "Anokha Gifts Instagram Reel 2" },
  { id: "DgXPqXxBSlr", title: "Anokha Gifts Instagram Reel 3" },
  { id: "DgWfqNNpmPL", title: "Anokha Gifts Instagram Reel 4" },
  { id: "Df_fe_xtOGc", title: "Anokha Gifts Instagram Reel 5" },
  { id: "Df1ueMfhxwr", title: "Anokha Gifts Instagram Reel 6" },
] as const;

function reelEmbedUrl(reelId: string) {
  return `https://www.instagram.com/reel/${reelId}/embed`;
}

export function InstagramGallery({
  items: _unusedFeedItems,
  profileUrl,
  username,
}: {
  /** Kept for homepage call-site compatibility; curated Reels are shown instead. */
  items: InstagramFeedItem[];
  profileUrl: string;
  username: string;
}) {
  void _unusedFeedItems;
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
          description={`Reels from @${handle} — watch personalised gifts and frames without leaving the page.`}
        />

        <div className="-mx-4 flex gap-4 overflow-x-auto px-4 pb-2 snap-x snap-mandatory sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3 xl:grid-cols-6">
          {INSTAGRAM_REELS.map((reel, index) => (
            <article
              key={reel.id}
              className="w-[min(72vw,16.5rem)] shrink-0 snap-start sm:w-auto"
            >
              <div className="overflow-hidden rounded-2xl border border-soft-border/70 bg-white shadow-sm">
                <div className="relative aspect-[9/16] w-full bg-[#fafafa]">
                  <iframe
                    src={reelEmbedUrl(reel.id)}
                    title={reel.title}
                    className="absolute inset-0 h-full w-full border-0"
                    loading={index < 2 ? "eager" : "lazy"}
                    allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                  />
                </div>
              </div>
            </article>
          ))}
        </div>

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
