import Link from "next/link";
import { ANNOUNCEMENTS } from "@/lib/navigation";

const SOCIAL_LINKS = [
  { href: "/contact", label: "Instagram", short: "Ig" },
  { href: "/contact", label: "Facebook", short: "Fb" },
  { href: "/contact", label: "WhatsApp", short: "Wa" },
] as const;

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

export function AnnouncementBar() {
  return (
    <div className="border-b border-white/10 bg-surface-deep text-white">
      <div className="container-brand grid grid-cols-1 items-center gap-2 py-2 xl:grid-cols-[1fr_auto_1fr]">
        <div className="hidden items-center gap-2 xl:flex">
          {SOCIAL_LINKS.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              aria-label={link.label}
              className="btn-tap inline-flex h-8 min-w-8 items-center justify-center rounded-full border border-white/20 px-2 text-xs font-semibold text-white/90 transition hover:border-brand-gold hover:text-brand-gold"
            >
              {link.short}
            </Link>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-center text-sm font-medium tracking-wide">
          {ANNOUNCEMENTS.map((item) => (
            <span key={item} className="inline-flex items-center gap-2">
              <span aria-hidden className="text-brand-gold">
                •
              </span>
              {item}
            </span>
          ))}
        </div>

        <div className="hidden justify-end xl:flex">
          <TopUtilityLinks />
        </div>
      </div>
    </div>
  );
}
