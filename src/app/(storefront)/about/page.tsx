import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { AboutPageContent } from "@/components/content/AboutPageContent";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "About Us",
  description:
    "Meet AnokhaGift, a personalised gifting brand by Rising Bharat Technology, creating thoughtful gifts for life's meaningful moments.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <div>
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "About Us" }]} />
      <AboutPageContent />
    </div>
  );
}
