import { FaqPageContent } from "@/components/content/FaqPageContent";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata() {
  return buildPageMetadata({
    title: "FAQ",
    description:
      "Answers about Anokha Gifts personalization, COD, shipping, WhatsApp orders, bulk gifting, and replacements.",
    path: "/faq",
  });
}

export default function FaqPage() {
  return <FaqPageContent />;
}
