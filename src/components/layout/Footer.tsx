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
    "Thoughtful personalized gifts and photo frames crafted for birthdays, anniversaries, weddings and every happy moment.";

  const social: Array<{ href: string; label: string }> = [];
  if (settings.social_instagram?.trim()) {
    social.push({ href: settings.social_instagram.trim(), label: "Instagram" });
  }
  if (settings.social_facebook?.trim()) {
    social.push({ href: settings.social_facebook.trim(), label: "Facebook" });
  }
  if (settings.social_youtube?.trim()) {
    social.push({ href: settings.social_youtube.trim(), label: "YouTube" });
  }
  if (settings.social_pinterest?.trim()) {
    social.push({ href: settings.social_pinterest.trim(), label: "Pinterest" });
  }

  return (
    <footer className="border-t border-soft-border bg-surface-deep text-white">
      <div className="container-brand grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <BrandLogo size="lg" onDark wordmarkAlwaysVisible />
          <p className="mt-2 text-sm text-brand-gold">{BRAND.tagline}</p>
          <p className="mt-5 max-w-md text-sm leading-relaxed text-white/75">{blurb}</p>
          {social.length ? (
            <ul className="mt-5 flex flex-wrap gap-3">
              {social.map((link) => (
                <li key={link.label}>
                  {isExternal(link.href) ? (
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-semibold text-brand-gold transition hover:text-white"
                    >
                      {link.label}
                    </a>
                  ) : (
                    <Link
                      href={link.href}
                      className="text-sm font-semibold text-brand-gold transition hover:text-white"
                    >
                      {link.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          ) : null}
          {(settings.support_email || settings.support_mobile) && (
            <p className="mt-4 text-sm text-white/65">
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

        {(
          [
            ["Shop", FOOTER_LINKS.shop],
            ["Occasions", FOOTER_LINKS.occasions],
            ["Help", FOOTER_LINKS.help],
          ] as const
        ).map(([title, links]) => (
          <div key={title}>
            <h3 className="font-heading text-xl text-white">{title}</h3>
            <ul className="mt-4 space-y-2">
              {links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-white/75 transition hover:text-brand-gold"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-white/10">
        <div className="container-brand flex flex-col gap-4 py-6 text-sm text-white/65 md:flex-row md:items-center md:justify-between">
          <p>
            © {year} {BRAND.name}. All rights reserved.
          </p>
          <ul className="flex flex-wrap gap-4">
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
