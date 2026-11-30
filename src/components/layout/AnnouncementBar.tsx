import Link from "next/link";
import { getPublicSiteSettings } from "@/features/content/queries";
import { ANNOUNCEMENTS } from "@/lib/navigation";

function isExternal(href: string): boolean {
  return /^https?:\/\//i.test(href);
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden className={className}>
      <rect
        x="3.5"
        y="3.5"
        width="17"
        height="17"
        rx="5"
        stroke="currentColor"
        strokeWidth="1.75"
      />
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.75" />
      <circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" />
    </svg>
  );
}

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      <path d="M14.5 8.5V7.2c0-.7.5-1.2 1.2-1.2H17V3h-2c-2.4 0-4 1.6-4 4v1.5H9V11h2v10h3.5V11H17l.5-2.5h-3z" />
    </svg>
  );
}

function YoutubeIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      <path d="M23.5 7.2a3 3 0 0 0-2.1-2.1C19.5 4.6 12 4.6 12 4.6s-7.5 0-9.4.5A3 3 0 0 0 .5 7.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-4.8zM9.8 15.5v-7l6.2 3.5-6.2 3.5z" />
    </svg>
  );
}

function PinterestIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      <path d="M12 2C6.5 2 2 6.5 2 12c0 4.2 2.6 7.8 6.3 9.2-.1-.8-.2-2 0-2.9.2-.8 1.3-5.4 1.3-5.4s-.3-.7-.3-1.6c0-1.5.9-2.6 2-2.6.9 0 1.4.7 1.4 1.5 0 .9-.6 2.3-.9 3.5-.3 1.1.5 1.9 1.5 1.9 1.8 0 3.2-1.9 3.2-4.7 0-2.4-1.8-4.2-4.3-4.2-2.9 0-4.6 2.2-4.6 4.4 0 .9.3 1.8.8 2.3.1.1.1.2.1.3l-.3 1.1c0 .2-.2.2-.3.1-1.3-.6-2.1-2.5-2.1-4 0-3.3 2.4-6.3 6.8-6.3 3.6 0 6.4 2.6 6.4 6 0 3.6-2.3 6.5-5.4 6.5-1.1 0-2-.5-2.4-1.2l-.7 2.5c-.2.9-.9 2-1.3 2.7A10 10 0 0 0 12 22c5.5 0 10-4.5 10-10S17.5 2 12 2z" />
    </svg>
  );
}

const SOCIAL_ICONS = {
  Instagram: InstagramIcon,
  Facebook: FacebookIcon,
  YouTube: YoutubeIcon,
  Pinterest: PinterestIcon,
} as const;

type SocialKey = keyof typeof SOCIAL_ICONS;

function SocialButton({
  href,
  label,
}: {
  href: string;
  label: SocialKey;
}) {
  const Icon = SOCIAL_ICONS[label];
  const className =
    "btn-tap inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/25 text-white transition hover:border-brand-gold hover:bg-white/10 hover:text-brand-gold";

  if (isExternal(href)) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={label}
        className={className}
      >
        <Icon className="h-4 w-4" />
      </a>
    );
  }

  return (
    <Link href={href} aria-label={label} className={className}>
      <Icon className="h-4 w-4" />
    </Link>
  );
}

export async function AnnouncementBar() {
  const settings = await getPublicSiteSettings();
  const announcementBits = settings.announcement_text
    ?.split("|")
    .map((s) => s.trim().replace(/personalized with love/gi, "Cash On Delivery"))
    .filter(Boolean);
  const ticker =
    announcementBits && announcementBits.length > 0 ? announcementBits : ANNOUNCEMENTS;

  const socialLinks: Array<{ href: string; label: SocialKey }> = [];
  if (settings.social_instagram?.trim()) {
    socialLinks.push({ href: settings.social_instagram.trim(), label: "Instagram" });
  } else {
    socialLinks.push({
      href: "https://www.instagram.com/anokhagifts/",
      label: "Instagram",
    });
  }
  if (settings.social_facebook?.trim()) {
    socialLinks.push({ href: settings.social_facebook.trim(), label: "Facebook" });
  }
  if (settings.social_youtube?.trim()) {
    socialLinks.push({ href: settings.social_youtube.trim(), label: "YouTube" });
  } else {
    socialLinks.push({
      href: "https://www.youtube.com/@AnokhaGifts",
      label: "YouTube",
    });
  }
  if (settings.social_pinterest?.trim()) {
    socialLinks.push({ href: settings.social_pinterest.trim(), label: "Pinterest" });
  }

  return (
    <div className="border-b border-white/10 bg-surface-deep text-white">
      <div className="container-brand grid grid-cols-1 items-center gap-2 py-2 sm:grid-cols-[auto_1fr] lg:grid-cols-[1fr_auto_1fr]">
        <div className="flex items-center justify-center gap-2 sm:justify-start">
          {socialLinks.map((link) => (
            <SocialButton key={link.label} href={link.href} label={link.label} />
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-center text-sm font-medium tracking-wide lg:col-start-2">
          {ticker.map((item) => (
            <span key={item} className="inline-flex items-center gap-2">
              <span aria-hidden className="text-brand-gold">
                •
              </span>
              {item}
            </span>
          ))}
        </div>

        <div className="hidden lg:block" aria-hidden />
      </div>
    </div>
  );
}
