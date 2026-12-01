import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import { getPublicSiteSettings } from "@/features/content/queries";

import { BRAND } from "@/lib/brand";

const SUPPORT_EMAIL = BRAND.supportEmail;
const SUPPORT_MOBILE = BRAND.supportMobile;

const VALUES = [
  {
    n: "01",
    title: "Personal by design",
    body: "Your photos, names and messages are at the heart of the product—not an afterthought.",
  },
  {
    n: "02",
    title: "Care in every detail",
    body: "We focus on clear personalisation choices, careful production and secure packaging.",
  },
  {
    n: "03",
    title: "Gifting made easy",
    body: "Our online experience is designed to make discovering, customising and ordering gifts straightforward.",
  },
  {
    n: "04",
    title: "Respect for your memories",
    body: "Customer photographs and personalisation files are handled only for creating and supporting the requested order, as explained in our Privacy Policy.",
  },
  {
    n: "05",
    title: "Honest support",
    body: "From product questions to delivery concerns, we aim to communicate clearly and find practical solutions.",
  },
  {
    n: "06",
    title: "Gifts for every connection",
    body: "We create options for partners, parents, children, friends, colleagues, clients and everyone who matters.",
  },
] as const;

const FEEDBACK = [
  { stars: 5, label: "5 Stars" },
  { stars: 4, label: "4 Stars" },
  { stars: 3, label: "3 Stars" },
  { stars: 2, label: "2 Stars" },
] as const;

function Stars({ count }: { count: number }) {
  return (
    <p className="text-xl tracking-[0.2em] text-brand-gold" aria-hidden="true">
      {Array.from({ length: 5 }, (_, index) => (index < count ? "★" : "☆")).join(" ")}
    </p>
  );
}

function formatMobile(value: string) {
  const digits = value.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    return `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`;
  }
  if (digits.length === 10) return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
  return value;
}

function whatsappHref(value: string) {
  const digits = value.replace(/\D/g, "");
  const withCountry = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${withCountry}`;
}

async function loadSupportContact() {
  try {
    const settings = await getPublicSiteSettings();
    return {
      email: settings.support_email?.trim() || SUPPORT_EMAIL,
      mobile: settings.support_mobile?.trim() || SUPPORT_MOBILE,
    };
  } catch {
    return { email: SUPPORT_EMAIL, mobile: SUPPORT_MOBILE };
  }
}

export async function AboutPageContent() {
  const support = await loadSupportContact();
  const mobileLabel = formatMobile(support.mobile);

  return (
    <div className="bg-white text-charcoal">
      <div className="container-brand px-4 py-16 text-center md:py-20">
        <h1 className="font-heading text-4xl font-bold uppercase tracking-wide text-brand-blue md:text-5xl">
          Anokha Gifts
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-base text-muted md:text-lg">
          Thoughtful personalised gifts and photo frames for life&apos;s meaningful moments
        </p>

        <h2 className="mt-12 font-heading text-2xl font-bold text-brand-blue md:text-3xl">Our Journey</h2>
        <div className="mx-auto mt-5 max-w-4xl space-y-5 text-sm leading-relaxed text-charcoal md:text-base">
          <p>
            Anokha Gifts creates personalised gifts and photo frames for birthdays, anniversaries,
            weddings, festivals and everyday surprises. Our aim is a simple way to turn a
            photograph, a name or a message into a gift made for one person.
          </p>
          <p>
            We look after the details that matter: clear product choices, careful personalisation,
            secure packaging and support from the moment you order until the gift is delivered.
          </p>
          <p>
            From a single keepsake to bulk and corporate gifting, Anokha Gifts is here to help you
            give something that feels personal.
          </p>
        </div>

        <div className="mx-auto mt-14 max-w-xl rounded-brand-xl border border-soft-border bg-warm-ivory px-6 py-8">
          <h2 className="font-heading text-2xl font-bold text-brand-blue md:text-3xl">
            Our customer support
          </h2>
          <p className="mt-4 text-sm text-charcoal md:text-base">
            Mail :-{" "}
            <a href={`mailto:${support.email}`} className="font-semibold text-brand-gold-dark hover:underline">
              {support.email}
            </a>
          </p>
          <p className="mt-2 text-sm text-charcoal md:text-base">
            WhatsApp :-{" "}
            <a
              href={whatsappHref(support.mobile)}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-brand-gold-dark hover:underline"
            >
              {mobileLabel}
            </a>
          </p>
          <p className="mt-3 text-sm text-muted">Support hours: Monday to Sunday, 24 Hours Available · Gurgaon Phase IV, Gurugram - 122015</p>
        </div>

        <h2 className="mt-14 font-heading text-2xl font-bold uppercase tracking-wide text-brand-blue md:text-3xl">
          Customer feedback
        </h2>
        <ul className="mx-auto mt-8 grid max-w-5xl gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEEDBACK.map((item) => (
            <li
              key={item.label}
              className="rounded-brand-lg border border-soft-border bg-warm-ivory px-4 py-8 shadow-brand-sm"
            >
              <Stars count={item.stars} />
              <p className="mt-4 text-base font-semibold text-charcoal">{item.label}</p>
              <p className="sr-only">{item.stars} out of 5 stars</p>
            </li>
          ))}
        </ul>
      </div>

      <header className="border-y border-soft-border bg-gradient-to-br from-warm-ivory via-white to-warm-ivory-deep">
        <div className="container-brand py-16 md:py-24">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand-gold-dark">
            About AnokhaGift
          </p>
          <h2 className="mt-4 max-w-3xl font-heading text-hero text-brand-blue">
            Thoughtful gifts made for your one-of-a-kind moments
          </h2>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">
            AnokhaGift helps you turn photographs, names, messages and memories into meaningful
            gifts. From birthdays and anniversaries to weddings, festivals and everyday surprises,
            we make personal gifting simple, creative and memorable.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/shop">Explore Gifts</ButtonLink>
            <ButtonLink href="/book-an-appointment" variant="outline">
              Plan a Custom Gift
            </ButtonLink>
          </div>
        </div>
      </header>

      <section className="container-brand py-16 md:py-20">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand-gold-dark">
              Our Story
            </p>
            <h2 className="mt-3 font-heading text-section text-brand-blue">
              A little more feeling in every gift
            </h2>
          </div>
          <div className="space-y-4 text-base leading-relaxed text-muted md:text-lg">
            <p>
              We believe the best gifts do more than look beautiful—they remind people of a shared
              story, a special person or a moment worth keeping.
            </p>
            <p>
              AnokhaGift was created to bring personalisation, design and convenient online shopping
              together in one place. Customers can choose a product, add their photographs or
              message, review the details and order a gift designed especially for the recipient.
            </p>
            <p>
              Whether you are celebrating a major milestone or simply saying “I&apos;m thinking of
              you,” our goal is to help you give something that feels genuinely personal.
            </p>
          </div>
        </div>
      </section>

      <section className="border-y border-soft-border bg-white py-16 md:py-20">
        <div className="container-brand">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand-gold-dark">
            What Matters to Us
          </p>
          <h2 className="mt-3 font-heading text-section text-brand-blue">Made with meaning</h2>
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {VALUES.map((item) => (
              <li
                key={item.n}
                className="rounded-brand-lg border border-soft-border bg-warm-ivory/60 p-6"
              >
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-warm-ivory-deep text-sm font-bold text-brand-blue">
                  {item.n}
                </span>
                <h3 className="mt-4 font-heading text-xl text-charcoal">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{item.body}</p>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-sm text-muted">
            Read how we handle your photos in our{" "}
            <Link href="/privacy-policy" className="font-semibold text-brand-blue hover:underline">
              Privacy Policy
            </Link>
            .
          </p>
        </div>
      </section>

      <section className="container-brand py-16 text-center md:py-20">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand-gold-dark">
          Our Promise
        </p>
        <h2 className="mx-auto mt-3 max-w-3xl font-heading text-section text-brand-blue">
          Your memory deserves thoughtful treatment
        </h2>
        <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-muted md:text-lg">
          We aim to present product and personalisation information clearly, produce each order
          according to the confirmed selections, and keep you informed as it moves from creation to
          delivery.
        </p>
        <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-muted md:text-lg">
          Because personalised gifts are made especially for you, we encourage customers to carefully
          review names, dates, photographs and messages before placing an order. If a verified
          production or delivery issue occurs, our support and{" "}
          <Link
            href="/replacement-policy"
            className="font-semibold text-brand-blue hover:underline"
          >
            replacement policies
          </Link>{" "}
          are there to help.
        </p>
      </section>

      <section className="container-brand pb-16 md:pb-20">
        <div className="rounded-brand-xl bg-brand-blue px-8 py-12 text-white md:px-12">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand-gold">
            Our Business
          </p>
          <h2 className="mt-3 font-heading text-section">Thoughtful gifts, made with care</h2>
          <p className="mt-5 max-w-3xl text-base leading-relaxed text-white/80 md:text-lg">
            AnokhaGift combines technology, e-commerce and customer-focused service to build a
            dependable gifting experience—from product discovery and personalisation to secure
            payment, fulfilment and delivery support.
          </p>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-white/80 md:text-lg">
            We also welcome bulk and corporate gifting enquiries for employee celebrations, client
            appreciation, events, festivals and branded gifting requirements.{" "}
            <Link href="/corporate-gifts" className="font-semibold text-brand-gold hover:underline">
              Explore corporate gifts
            </Link>
            .
          </p>
        </div>
      </section>

      <section className="container-brand pb-20">
        <div className="flex flex-col items-start justify-between gap-6 rounded-brand-xl border border-soft-border bg-white px-8 py-10 md:flex-row md:items-center md:px-10">
          <div>
            <h2 className="font-heading text-2xl text-brand-blue md:text-3xl">
              Let’s create something special
            </h2>
            <p className="mt-2 text-muted">
              Need help choosing or personalising a gift? Our team would love to help.
            </p>
          </div>
          <ButtonLink href="/contact">Contact Us</ButtonLink>
        </div>
        <p className="mt-8 text-center text-sm text-muted">
          © {new Date().getFullYear()} AnokhaGift.
        </p>
      </section>
    </div>
  );
}
