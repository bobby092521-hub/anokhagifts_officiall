import { getPublicSiteSettings } from "@/features/content/queries";
import { DEFAULT_INSTAGRAM_PROFILE_URL } from "@/lib/instagram/feed";

const FALLBACK_EMAIL = "anokhagifts1@gmail.com";
const FALLBACK_MOBILE = "+918750416130";

function whatsappHref(mobile: string | undefined): string {
  const digits = (mobile ?? FALLBACK_MOBILE).replace(/\D/g, "");
  const withCountry = digits.length === 10 ? `91${digits}` : digits;
  return withCountry.length >= 10 ? `https://wa.me/${withCountry}` : "/contact";
}

function IconWhatsApp() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor" aria-hidden="true">
      <path d="M12.04 2C6.58 2 2.15 6.4 2.15 11.83c0 1.74.46 3.44 1.34 4.94L2 22l5.39-1.41a10 10 0 0 0 4.65 1.18h.01c5.46 0 9.89-4.4 9.89-9.83C21.94 6.4 17.5 2 12.04 2Zm5.76 13.89c-.24.68-1.4 1.3-1.94 1.38-.5.08-1.12.11-1.81-.11-.42-.14-.95-.31-1.64-.6-2.88-1.24-4.76-4.14-4.9-4.33-.14-.19-1.16-1.54-1.16-2.94s.73-2.08 1-2.37c.24-.28.64-.41 1.02-.41.12 0 .23 0 .33.01.3.01.45-.05.7.54.24.6.83 2.08.9 2.23.07.15.12.33.02.53-.1.2-.14.33-.28.5-.14.18-.3.39-.42.53-.14.14-.28.29-.12.56.16.28.72 1.18 1.54 1.91 1.06.95 1.95 1.24 2.23 1.38.28.14.44.12.6-.07.16-.19.7-.81.88-1.09.19-.28.37-.23.62-.14.26.1 1.63.77 1.91.91.28.14.46.21.53.33.07.12.07.68-.17 1.36Z" />
    </svg>
  );
}

function IconInstagram() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <rect x="4" y="4" width="16" height="16" rx="5" />
      <circle cx="12" cy="12" r="3.5" />
      <circle cx="17.2" cy="6.8" r="0.8" fill="currentColor" stroke="none" />
    </svg>
  );
}

function IconMail() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <rect x="3.5" y="5.5" width="17" height="13" rx="2" />
      <path d="m4 7 8 6 8-6" />
    </svg>
  );
}

export async function WhatsAppButton() {
  const settings = await getPublicSiteSettings();
  const email = settings.support_email?.trim() || FALLBACK_EMAIL;
  const instagram = settings.social_instagram?.trim() || DEFAULT_INSTAGRAM_PROFILE_URL;
  const whatsapp = whatsappHref(settings.support_mobile);

  const links = [
    {
      href: whatsapp,
      label: "Chat on WhatsApp",
      className: "bg-[#25D366] text-white",
      external: whatsapp.startsWith("http"),
      icon: <IconWhatsApp />,
      delay: "0s",
    },
    {
      href: instagram,
      label: "Open Instagram",
      className: "bg-[#E1306C] text-white",
      external: true,
      icon: <IconInstagram />,
      delay: "0.25s",
    },
    {
      href: `mailto:${email}`,
      label: "Email Anokha Gifts",
      className: "bg-[#F5B400] text-white",
      external: false,
      icon: <IconMail />,
      delay: "0.5s",
    },
  ];

  return (
    <div className="fixed bottom-6 right-4 z-40 flex flex-col gap-3">
      {links.map((link) => (
        <a
          key={link.label}
          href={link.href}
          aria-label={link.label}
          {...(link.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          style={{ animationDelay: link.delay }}
          className={`contact-blink inline-flex h-12 w-12 items-center justify-center rounded-full shadow-brand-lg ${link.className}`}
        >
          {link.icon}
        </a>
      ))}
    </div>
  );
}
