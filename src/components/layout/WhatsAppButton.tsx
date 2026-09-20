import { getPublicSiteSettings } from "@/features/content/queries";

function whatsappHref(mobile: string | undefined): string | null {
  if (!mobile?.trim()) return null;
  const digits = mobile.replace(/\D/g, "");
  if (digits.length < 10) return null;
  const withCountry = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${withCountry}`;
}

export async function WhatsAppButton() {
  const settings = await getPublicSiteSettings();
  const href = whatsappHref(settings.support_mobile) ?? "/contact";
  const external = href.startsWith("http");

  const className =
    "btn-tap fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-brand-emerald px-4 py-3 text-sm font-semibold text-white shadow-brand-lg transition hover:brightness-110";

  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className={className}
      >
        <span aria-hidden>💬</span>
        Help
      </a>
    );
  }

  return (
    <a href={href} aria-label="Contact help" className={className}>
      <span aria-hidden>💬</span>
      Help
    </a>
  );
}
