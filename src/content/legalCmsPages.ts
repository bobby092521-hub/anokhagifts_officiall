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
    seoTitle: "Privacy Policy | AnokhaGift",
    seoDescription:
      "Privacy Policy for AnokhaGift, a brand of Rising Bharat Technology.",
    contentFile: "privacy-policy.html",
  },
  {
    slug: "terms",
    title: "Terms & Conditions",
    seoTitle: "Terms and Conditions | AnokhaGift",
    seoDescription:
      "Terms and Conditions for AnokhaGift, a brand of Rising Bharat Technology.",
    contentFile: "terms.html",
  },
  {
    slug: "replacement-policy",
    title: "Return Policy",
    seoTitle: "Return Replacement and Refund Policy | AnokhaGift",
    seoDescription:
      "Return, Replacement and Refund Policy for AnokhaGift, a brand of Rising Bharat Technology.",
    contentFile: "replacement-policy.html",
  },
  {
    slug: "shipping-policy",
    title: "Shipping Policy",
    seoTitle: "Shipping Policy | AnokhaGift",
    seoDescription:
      "Shipping Policy for AnokhaGift, a brand of Rising Bharat Technology.",
    contentFile: "shipping-policy.html",
  },
  {
    slug: "book-an-appointment",
    title: "Book an Appointment",
    seoTitle: "Book a Gift Consultation | AnokhaGift",
    seoDescription:
      "Book a Gift Consultation for AnokhaGift, a brand of Rising Bharat Technology.",
    contentFile: "book-an-appointment.html",
  },
];

export function loadLegalCmsPageContent(contentFile: string): string {
  const path = join(process.cwd(), "content", "cms-pages", contentFile);
  return readFileSync(path, "utf8").trim();
}
