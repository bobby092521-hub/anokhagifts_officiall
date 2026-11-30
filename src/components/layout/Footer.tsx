import Link from "next/link";
import { getPublicSiteSettings } from "@/features/content/queries";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { BRAND } from "@/lib/brand";
import { FOOTER_LINKS } from "@/lib/navigation";

function isExternal(href: string): boolean {
  return /^https?:\/\//i.test(href);
}

export async function Footer() {
  const year = new Date().getFullYear();
  const settings = await getPublicSiteSettings();
  const blurb =
    settings.footer_text?.trim() ||
    "Personalized gifts and photo frames for birthdays, anniversaries, weddings and every happy moment.";

  const social: Array<{ href: string; label: string }> = [];
  if (settings.social_instagram?.trim()) {
    social.push({ href: settings.social_instagram.trim(), label: "Instagram" });
  } else {
    social.push({
      href: "https://www.instagram.com/anokhagifts/",
      label: "Instagram",
    });
  }
  if (settings.social_facebook?.trim()) {
    social.push({ href: settings.social_facebook.trim(), label: "Facebook" });
  }
  if (settings.social_youtube?.trim()) {
    social.push({ href: settings.social_youtube.trim(), label: "YouTube" });
  } else {
    social.push({
      href: "https://www.youtube.com/@AnokhaGifts",
      label: "YouTube",
    });
  }
  if (settings.social_pinterest?.trim()) {
    social.push({ href: settings.social_pinterest.trim(), label: "Pinterest" });
  }

  return (
    <footer className="border-t border-soft-border bg-surface-deep text-white">
      <div className="container-brand grid gap-6 py-8 sm:gap-8 sm:py-9 md:grid-cols-2 lg:grid-cols-12 lg:gap-6 lg:py-8">
        <div className="md:col-span-2 lg:col-span-4">
          <BrandLogo size="md" onDark wordmarkAlwaysVisible />
          <p className="mt-1.5 text-xs text-brand-gold sm:text-sm">{BRAND.tagline}</p>
          <p className="mt-2.5 max-w-sm text-xs leading-relaxed text-white/70 sm:text-sm">
            {blurb}
          </p>
          {social.length ? (
            <ul className="mt-3 flex flex-wrap gap-x-3 gap-y-1">
              {social.map((link) => (
                <li key={link.label}>
                  {isExternal(link.href) ? (
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-semibold text-brand-gold transition hover:text-white sm:text-sm"
                    >
                      {link.label}
                    </a>
                  ) : (
                    <Link
                      href={link.href}
                      className="text-xs font-semibold text-brand-gold transition hover:text-white sm:text-sm"
                    >
                      {link.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          ) : null}
          {(settings.support_email || settings.support_mobile) && (
            <p className="mt-2 text-xs text-white/60 sm:text-sm">
              {settings.support_email ? (
                <a href={`mailto:${settings.support_email}`} className="hover:text-brand-gold">
                  {settings.support_email}
                </a>
              ) : null}
              {settings.support_email && settings.support_mobile ? " · " : null}
              {settings.support_mobile ? (
                <a href={`tel:${settings.support_mobile}`} className="hover:text-brand-gold">
                  {settings.support_mobile}
                </a>
              ) : null}
            </p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-5 sm:gap-6 md:col-span-2 md:grid-cols-3 lg:col-span-8 lg:gap-4">
          {(
            [
              ["Shop", FOOTER_LINKS.shop],
              ["Occasions", FOOTER_LINKS.occasions],
              ["Help", FOOTER_LINKS.help],
            ] as const
          ).map(([title, links]) => (
            <div key={title}>
              <h3 className="font-heading text-base text-white sm:text-lg">{title}</h3>
              <ul className="mt-2.5 space-y-1">
                {links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-xs text-white/70 transition hover:text-brand-gold sm:text-sm"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-brand flex flex-col gap-2 py-3.5 text-xs text-white/60 sm:flex-row sm:items-center sm:justify-between sm:py-4 sm:text-sm">
          <p>
            © {year} {BRAND.name}. All rights reserved.
          </p>
          <ul className="flex flex-wrap gap-x-4 gap-y-1">
            {FOOTER_LINKS.company.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="hover:text-brand-gold">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
