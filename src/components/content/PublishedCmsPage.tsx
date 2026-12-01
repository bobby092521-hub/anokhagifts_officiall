import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { buildPageMetadata } from "@/lib/seo";
import { getPublishedPageBySlug } from "@/features/content/queries";
import type { Metadata } from "next";

const FALLBACK_COPY: Record<string, { title: string; paragraph: string }> = {
  about: {
    title: "About Anokha Gift",
    paragraph:
      "Anokha Gift creates thoughtful personalized gifts and photo frames for celebrations across India. Full story content will appear here once published in the CMS.",
  },
  contact: {
    title: "Contact Us",
    paragraph:
      "Reach out for order help, bulk gifting, or product questions. Contact details and form handling will be enabled in a later phase.",
  },
  faq: {
    title: "FAQ",
    paragraph:
      "Frequently asked questions about personalization, delivery, and replacements will be published here soon.",
  },
  "shipping-policy": {
    title: "Shipping Policy",
    paragraph:
      "Delivery timelines, shipping charges and tracking for Anokha Gifts. Effective 18 September 2026.",
  },
  "replacement-policy": {
    title: "Return Policy",
    paragraph:
      "Return, replacement and refund rules for Anokha Gifts orders. Effective 18 September 2026.",
  },
  "privacy-policy": {
    title: "Privacy Policy",
    paragraph:
      "Our Privacy Policy explains how Anokha Gifts collects, uses and protects your information. Effective 18 September 2026.",
  },
  terms: {
    title: "Terms & Conditions",
    paragraph:
      "These Terms & Conditions govern use of the Anokha Gifts website and purchases. Effective 18 September 2026.",
  },
  "book-an-appointment": {
    title: "Book an Appointment",
    paragraph:
      "Book a complimentary gift consultation with AnokhaGift for personalisation help, bulk orders, and occasion planning.",
  },
};

function looksLikeHtml(value: string): boolean {
  return /<[a-z][\s\S]*>/i.test(value);
}

export async function cmsPageMetadata(slug: string, path: string): Promise<Metadata> {
  let page = null;
  try {
    page = await getPublishedPageBySlug(slug);
  } catch {
    page = null;
  }
  const fallback = FALLBACK_COPY[slug];
  const title = page?.seoTitle ?? page?.title ?? fallback?.title ?? slug;
  const description =
    page?.seoDescription ??
    (page?.content
      ? page.content.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 160)
      : fallback?.paragraph.slice(0, 160)) ??
    "";
  return buildPageMetadata({ title, description, path });
}

export async function PublishedCmsPage({
  slug,
  showContactNotice,
}: {
  slug: string;
  showContactNotice?: boolean;
}) {
  let page = null;
  try {
    page = await getPublishedPageBySlug(slug);
  } catch {
    page = null;
  }
  const fallback = FALLBACK_COPY[slug];
  const title = page?.title ?? fallback?.title ?? slug;
  const body =
    page?.content ??
    fallback?.paragraph ??
    "Content for this page is not available yet.";
  const html = looksLikeHtml(body);

  return (
    <div>
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: title }]} />
      <article className="container-brand max-w-3xl pb-20 pt-6">
        <h1 className="font-heading text-hero text-brand-blue">{title}</h1>
        {html ? (
          <div
            className="cms-content mt-8 text-base leading-relaxed text-charcoal md:text-lg"
            dangerouslySetInnerHTML={{ __html: body }}
          />
        ) : (
          <div className="mt-8 whitespace-pre-wrap text-base leading-relaxed text-charcoal md:text-lg">
            {body}
          </div>
        )}
        {showContactNotice ? (
          <section className="mt-12 rounded-brand-lg border border-soft-border bg-surface p-6">
            <h2 className="font-heading text-xl text-brand-blue">Send a message</h2>
            <p className="mt-2 text-sm text-muted">
              The contact form is not connected yet. Please check back soon or use the details
              above when available.
            </p>
            <form className="mt-6 space-y-4 opacity-60">
              <fieldset disabled className="space-y-4">
                <label className="block text-sm font-medium">
                  Name
                  <input
                    type="text"
                    disabled
                    className="mt-1 w-full rounded-brand-md border border-soft-border px-3 py-2"
                    placeholder="Your name"
                  />
                </label>
                <label className="block text-sm font-medium">
                  Email
                  <input
                    type="email"
                    disabled
                    className="mt-1 w-full rounded-brand-md border border-soft-border px-3 py-2"
                    placeholder="you@example.com"
                  />
                </label>
                <label className="block text-sm font-medium">
                  Message
                  <textarea
                    disabled
                    rows={4}
                    className="mt-1 w-full rounded-brand-md border border-soft-border px-3 py-2"
                    placeholder="How can we help?"
                  />
                </label>
                <button
                  type="button"
                  disabled
                  className="cursor-not-allowed rounded-full bg-brand-blue/50 px-6 py-3 text-sm font-semibold text-white"
                >
                  Submit (coming soon)
                </button>
              </fieldset>
            </form>
          </section>
        ) : null}
      </article>
    </div>
  );
}
