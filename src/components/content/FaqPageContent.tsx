import Link from "next/link";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { ButtonLink } from "@/components/ui/Button";
import { BRAND } from "@/lib/brand";

const FAQ_ITEMS: Array<{ question: string; answer: string }> = [
  {
    question: "How do I place an order?",
    answer:
      "Browse gifts on the site, open a product, and tap Buy Now / WhatsApp. Share your photo, name text, and delivery details on WhatsApp — we confirm the design before production.",
  },
  {
    question: "Do you offer Cash on Delivery (COD)?",
    answer:
      "Yes. Cash on Delivery is available for most pin codes in India. Confirm COD while chatting with us on WhatsApp before we start production.",
  },
  {
    question: "How does personalization work?",
    answer:
      "Upload a clear photo and tell us the names, dates, or message you want. We prepare a preview when needed, then print and craft your gift after you approve.",
  },
  {
    question: "What photo quality should I send?",
    answer:
      "Send the highest resolution photo you have (preferably original camera or gallery file). Avoid heavily cropped or blurry screenshots for the best print result.",
  },
  {
    question: "How long does delivery take?",
    answer:
      "Most personalized gifts take a few business days for production, then courier transit time based on your city. Festival seasons may add a little extra time — we share an ETA on WhatsApp.",
  },
  {
    question: "Can I order bulk or corporate gifts?",
    answer:
      "Yes. For office farewell kits, employee gifts, or event hampers, message us on WhatsApp with quantity and occasion. We help with packaging and consistent personalization.",
  },
  {
    question: "What if my gift arrives damaged?",
    answer:
      "Share clear unboxing photos on WhatsApp within 48 hours. Eligible transit damage cases are supported with replacement guidance under our replacement policy.",
  },
  {
    question: "Can I change my design after ordering?",
    answer:
      "If production has not started, yes — message us quickly with the updated photo or text. Once printing begins, changes may not be possible.",
  },
  {
    question: "Do you ship pan-India?",
    answer:
      "Yes, we ship across India through trusted courier partners. Remote locations may need extra transit days.",
  },
  {
    question: "How can I track my order?",
    answer:
      "Use Track Order on the website with your order details, or ask us on WhatsApp — we share courier tracking once your gift is dispatched.",
  },
];

export function FaqPageContent() {
  return (
    <div>
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "FAQ" }]} />
      <article className="container-brand max-w-3xl pb-20 pt-6">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-brand-gold">
          Help centre
        </p>
        <h1 className="mt-2 font-heading text-hero text-brand-blue">
          Frequently Asked Questions
        </h1>
        <p className="mt-4 text-base leading-relaxed text-muted md:text-lg">
          Quick answers about personalization, COD, shipping, and WhatsApp orders. Still stuck?{" "}
          <Link href="/contact" className="font-semibold text-brand-blue hover:underline">
            Contact us
          </Link>
          .
        </p>

        <div className="mt-10 space-y-3">
          {FAQ_ITEMS.map((item) => (
            <details
              key={item.question}
              className="group rounded-brand-lg border border-soft-border bg-surface open:shadow-brand-sm"
            >
              <summary className="cursor-pointer list-none px-5 py-4 font-heading text-lg text-brand-blue marker:content-none [&::-webkit-details-marker]:hidden">
                <span className="flex items-start justify-between gap-4">
                  <span>{item.question}</span>
                  <span
                    aria-hidden="true"
                    className="mt-1 shrink-0 text-brand-gold transition group-open:rotate-45"
                  >
                    +
                  </span>
                </span>
              </summary>
              <div className="border-t border-soft-border px-5 py-4 text-sm leading-relaxed text-charcoal md:text-base">
                {item.answer}
              </div>
            </details>
          ))}
        </div>

        <div className="mt-12 rounded-brand-lg border border-soft-border bg-warm-ivory p-6">
          <h2 className="font-heading text-xl text-brand-blue">Need more help?</h2>
          <p className="mt-2 text-sm text-muted md:text-base">
            Chat with us on WhatsApp for order updates, custom designs, and bulk gifting.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <ButtonLink href="/contact" variant="primary">
              Contact us
            </ButtonLink>
            <ButtonLink
              href={`https://wa.me/${BRAND.whatsappNumber}`}
              variant="outline"
              ariaLabel="Chat on WhatsApp"
            >
              WhatsApp
            </ButtonLink>
          </div>
        </div>
      </article>
    </div>
  );
}
