import Link from "next/link";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const DEFAULT_YOUTUBE_CHANNEL_URL = "https://www.youtube.com/@AnokhaGifts";
export const DEFAULT_YOUTUBE_HANDLE = "AnokhaGifts";

const YOUTUBE_SHORTS = [
  { id: "Qc9-F4yFcFE", title: "Anokha Gifts Short 1" },
  { id: "dydS8eZnpFc", title: "Anokha Gifts Short 2" },
  { id: "dRmsYjc9vb4", title: "Anokha Gifts Short 3" },
  { id: "KTkmG4IqNaY", title: "Anokha Gifts Short 4" },
  { id: "dydS8eZnpFc", title: "Anokha Gifts Short 5" },
] as const;

function embedUrl(videoId: string) {
  return `https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1&playsinline=1`;
}

export function YouTubeVideos({
  channelUrl = DEFAULT_YOUTUBE_CHANNEL_URL,
  handle = DEFAULT_YOUTUBE_HANDLE,
}: {
  channelUrl?: string;
  handle?: string;
}) {
  const href = channelUrl || DEFAULT_YOUTUBE_CHANNEL_URL;
  const displayHandle = handle.replace(/^@/, "") || DEFAULT_YOUTUBE_HANDLE;

  return (
    <section
      className="bg-[radial-gradient(circle_at_top,_#fff7f7_0%,_#f5eef0_55%,_#efe8ea_100%)] py-16 md:py-20"
      aria-labelledby="youtube-heading"
    >
      <div className="container-brand">
        <SectionHeading
          id="youtube-heading"
          eyebrow="Watch & shop"
          title="YouTube Videos"
          description={`Shorts from @${displayHandle} — personalised gifts, frames, and making-of moments.`}
        />

        <div className="-mx-4 flex gap-4 overflow-x-auto px-4 pb-2 snap-x snap-mandatory sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-5">
          {YOUTUBE_SHORTS.map((video, index) => (
            <article
              key={`${video.id}-${index}`}
              className="w-[min(72vw,16.5rem)] shrink-0 snap-start sm:w-auto"
            >
              <div className="overflow-hidden rounded-2xl border border-soft-border/70 bg-charcoal shadow-sm">
                <div className="relative aspect-[9/16] w-full bg-black">
                  <iframe
                    src={embedUrl(video.id)}
                    title={video.title}
                    className="absolute inset-0 h-full w-full border-0"
                    loading={index < 2 ? "eager" : "lazy"}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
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
            className="inline-flex items-center gap-2 rounded-full border border-soft-border bg-white px-5 py-2.5 text-sm font-semibold text-brand-blue shadow-sm transition hover:border-brand-blue/40 hover:text-[#FF0000]"
          >
            Follow @{displayHandle} on YouTube
          </Link>
        </div>
      </div>
    </section>
  );
}
