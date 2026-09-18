import Image from "next/image";
import Link from "next/link";
import { BRAND } from "@/lib/brand";
import { FOOTER_LINKS } from "@/lib/navigation";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-soft-border bg-surface-deep text-white">
      <div className="container-brand grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <Link
            href="/"
            className="inline-flex items-center gap-3"
            aria-label={`${BRAND.name} home`}
          >
            <Image
              src="/anokhagift-logo.jpeg"
              alt="Anokha Gifts logo"
              width={56}
              height={56}
              className="h-14 w-14 shrink-0 rounded-full object-cover"
            />
            <span>
              <span className="block font-heading text-3xl leading-none text-white">
                {BRAND.name}
              </span>
              <span className="mt-1.5 block text-sm text-brand-gold">
                {BRAND.tagline}
              </span>
            </span>
          </Link>
          <p className="mt-5 max-w-md text-sm leading-relaxed text-white/75">
            Thoughtful personalized gifts and photo frames crafted for birthdays,
            anniversaries, weddings and every happy moment.
          </p>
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
