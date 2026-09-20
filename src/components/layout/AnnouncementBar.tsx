import Link from "next/link";
import { getPublicSiteSettings } from "@/features/content/queries";
import { ANNOUNCEMENTS } from "@/lib/navigation";

function whatsappHref(mobile: string | undefined): string | null {
  if (!mobile?.trim()) return null;
  const digits = mobile.replace(/\D/g, "");
  if (digits.length < 10) return null;
  const withCountry = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${withCountry}`;
}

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

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      <path d="M12.04 2C6.58 2 2.15 6.4 2.15 11.84c0 1.98.58 3.83 1.58 5.4L2 22l4.9-1.63a9.9 9.9 0 0 0 5.14 1.41h.01c5.46 0 9.89-4.4 9.89-9.84C21.94 6.4 17.5 2 12.04 2zm5.76 13.9c-.24.68-1.4 1.25-1.93 1.33-.5.08-1.13.11-1.82-.11-.42-.14-.96-.31-1.65-.61-2.9-1.25-4.78-4.17-4.93-4.36-.14-.2-1.19-1.58-1.19-3.02 0-1.44.75-2.15 1.02-2.44.27-.3.59-.37.79-.37h.58c.19 0 .44-.07.69.53.26.62.88 2.15.96 2.3.08.16.13.34.03.54-.1.2-.15.33-.3.5-.15.18-.31.39-.45.53-.15.15-.3.31-.13.6.17.3.76 1.25 1.63 2.03 1.12 1 2.07 1.31 2.37 1.46.3.15.47.12.65-.07.18-.2.75-.87.95-1.17.2-.3.4-.25.68-.15.28.1 1.76.83 2.06.98.3.15.5.22.57.35.08.12.08.71-.16 1.39z" />
    </svg>
  );
}

const SOCIAL_ICONS = {
  Instagram: InstagramIcon,
  Facebook: FacebookIcon,
  WhatsApp: WhatsAppIcon,
} as const;

type SocialKey = keyof typeof SOCIAL_ICONS;

function TopUtilityLinks() {
  return (
    <div className="flex items-center gap-1.5">
      <Link
        href="/search"
        aria-label="Search"
        className="btn-tap inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-white/10 text-sm font-semibold text-white transition hover:bg-white/20"
      >
        ⌕
      </Link>
      <Link
        href="/account"
        aria-label="Account"
        className="btn-tap inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-white/10 text-sm font-semibold text-white transition hover:bg-white/20"
      >
        A
      </Link>
      <Link
        href="/wishlist"
        aria-label="Wishlist"
        className="btn-tap inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-white/10 text-sm font-semibold text-white transition hover:bg-white/20"
      >
        ♡
      </Link>
      <Link
        href="/cart"
        aria-label="Cart, 0 items"
        className="btn-tap relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-white/10 text-sm font-semibold text-white transition hover:bg-white/20"
      >
        <span aria-hidden>🛒</span>
        <span className="absolute -right-1 -top-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-gold px-1 text-[0.6rem] font-bold text-white">
          0
        </span>
      </Link>
    </div>
  );
}

function SocialButton({
  href,
  label,
}: {
  href: string;
  label: SocialKey;
}) {
  const Icon = SOCIAL_ICONS[label];
  const className =
    "btn-tap inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/20 text-white/90 transition hover:border-brand-gold hover:text-brand-gold";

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
    .map((s) => s.trim())
    .filter(Boolean);
  const ticker =
    announcementBits && announcementBits.length > 0 ? announcementBits : ANNOUNCEMENTS;

  const socialLinks: Array<{ href: string; label: SocialKey }> = [];
  if (settings.social_instagram?.trim()) {
    socialLinks.push({
      href: settings.social_instagram.trim(),
      label: "Instagram",
    });
  }
  if (settings.social_facebook?.trim()) {
    socialLinks.push({
      href: settings.social_facebook.trim(),
      label: "Facebook",
    });
  }
  const wa = whatsappHref(settings.support_mobile);
  if (wa) {
    socialLinks.push({ href: wa, label: "WhatsApp" });
  }

  return (
    <div className="border-b border-white/10 bg-surface-deep text-white">
      <div className="container-brand grid grid-cols-1 items-center gap-2 py-2 xl:grid-cols-[1fr_auto_1fr]">
        <div className="hidden xl:block" aria-hidden />

        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-center text-sm font-medium tracking-wide">
          {ticker.map((item) => (
            <span key={item} className="inline-flex items-center gap-2">
              <span aria-hidden className="text-brand-gold">
                •
              </span>
              {item}
            </span>
          ))}
        </div>

        <div className="hidden items-center justify-end gap-2 xl:flex">
          {socialLinks.map((link) => (
            <SocialButton key={link.label} href={link.href} label={link.label} />
          ))}
          <TopUtilityLinks />
        </div>
      </div>
    </div>
  );
}
