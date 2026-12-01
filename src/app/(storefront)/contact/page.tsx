import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { ContactForm } from "@/components/content/ContactForm";
import { ButtonLink } from "@/components/ui/Button";
import { BRAND } from "@/lib/brand";
import { buildPageMetadata } from "@/lib/seo";
import { getPublishedPageBySlug } from "@/features/content/queries";

const WHATSAPP_URL = `https://wa.me/${BRAND.whatsappNumber}`;
const SUPPORT_EMAIL = BRAND.supportEmail;
const SUPPORT_PHONE_DISPLAY = BRAND.supportMobile;

export async function generateMetadata() {
  const page = await getPublishedPageBySlug("contact");
  return buildPageMetadata({
    title: page?.seoTitle ?? page?.title ?? "Contact Us",
    description:
      page?.seoDescription ??
      "Contact Anokha Gifts for personalized gift help, bulk orders, and support on WhatsApp or email.",
    path: "/contact",
  });
}

export default async function ContactPage() {
  const page = await getPublishedPageBySlug("contact");
  const title = page?.title ?? "Contact Us";
  const intro =
    page?.content?.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() ||
    "Reach out for order help, bulk gifting, custom photo frames, or product questions. We reply fastest on WhatsApp.";

  return (
    <div>
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: title }]} />
      <article className="container-brand max-w-4xl pb-20 pt-6">
        <h1 className="font-heading text-hero text-brand-blue">{title}</h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted md:text-lg">
          {intro}
        </p>

        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-brand-lg border border-soft-border bg-surface p-5 shadow-brand-sm transition hover:border-brand-gold"
          >
            <p className="text-sm font-semibold uppercase tracking-[0.14em] text-brand-gold">
              WhatsApp
            </p>
            <p className="mt-2 font-heading text-xl text-brand-blue">
              {SUPPORT_PHONE_DISPLAY}
            </p>
            <p className="mt-1 text-sm text-muted">Fastest reply for orders</p>
          </a>
          <a
            href={`mailto:${SUPPORT_EMAIL}`}
            className="rounded-brand-lg border border-soft-border bg-surface p-5 shadow-brand-sm transition hover:border-brand-gold"
          >
            <p className="text-sm font-semibold uppercase tracking-[0.14em] text-brand-gold">
              Email
            </p>
            <p className="mt-2 break-all font-heading text-xl text-brand-blue">
              {SUPPORT_EMAIL}
            </p>
            <p className="mt-1 text-sm text-muted">Bulk & corporate queries</p>
          </a>
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-brand-lg border border-soft-border bg-surface p-5 shadow-brand-sm transition hover:border-brand-gold"
          >
            <p className="text-sm font-semibold uppercase tracking-[0.14em] text-brand-gold">
              Call / Chat
            </p>
            <p className="mt-2 font-heading text-xl text-brand-blue">
              {SUPPORT_PHONE_DISPLAY}
            </p>
            <p className="mt-1 text-sm text-muted">Monday to Sunday, 24 Hours Available · Gurgaon Phase IV, 122015</p>
          </a>
        </div>

        <section className="mt-12 rounded-brand-lg border border-soft-border bg-surface p-6 shadow-brand-sm md:p-8">
          <h2 className="font-heading text-2xl text-brand-blue">Send a message</h2>
          <p className="mt-2 text-sm text-muted md:text-base">
            Fill the form and we will open WhatsApp with your message ready to send.
          </p>
          <div className="mt-6">
            <ContactForm />
          </div>
        </section>

        <div className="mt-10 flex flex-wrap gap-3">
          <ButtonLink href="/shop" variant="secondary">
            Browse gifts
          </ButtonLink>
          <ButtonLink href="/book-an-appointment" variant="outline">
            Book an appointment
          </ButtonLink>
        </div>
      </article>
    </div>
  );
}
