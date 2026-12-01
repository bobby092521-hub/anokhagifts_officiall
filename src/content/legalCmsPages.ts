import { readFileSync } from "node:fs";
import { join } from "node:path";

export type LegalCmsPageDef = {
  slug: string;
  title: string;
  seoTitle: string;
  seoDescription: string;
  contentFile: string;
};

export const LEGAL_CMS_PAGES: LegalCmsPageDef[] = [
  {
    slug: "privacy-policy",
    title: "Privacy Policy",
    seoTitle: "Privacy Policy | Anokha Gifts",
    seoDescription:
      "Read how Anokha Gifts collects, uses and protects your personal information. Effective 18 September 2026.",
    contentFile: "privacy-policy.html",
  },
  {
    slug: "terms",
    title: "Terms & Conditions",
    seoTitle: "Terms & Conditions | Anokha Gifts",
    seoDescription:
      "Terms governing use of the Anokha Gifts website and purchases. Effective 18 September 2026.",
    contentFile: "terms.html",
  },
  {
    slug: "replacement-policy",
    title: "Return Policy",
    seoTitle: "Return, Replacement & Refund Policy | Anokha Gifts",
    seoDescription:
      "Return, replacement and refund rules for Anokha Gifts orders. Effective 18 September 2026.",
    contentFile: "replacement-policy.html",
  },
  {
    slug: "shipping-policy",
    title: "Shipping Policy",
    seoTitle: "Shipping Policy | Anokha Gifts",
    seoDescription:
      "Delivery timelines, shipping charges and tracking for Anokha Gifts. Effective 18 September 2026.",
    contentFile: "shipping-policy.html",
  },
  {
    slug: "book-an-appointment",
    title: "Book an Appointment",
    seoTitle: "Book a Gift Consultation | AnokhaGift",
    seoDescription:
      "Book a Gift Consultation for AnokhaGift.",
    contentFile: "book-an-appointment.html",
  },
];

export function loadLegalCmsPageContent(contentFile: string): string {
  const path = join(process.cwd(), "content", "cms-pages", contentFile);
  return readFileSync(path, "utf8").trim();
}
