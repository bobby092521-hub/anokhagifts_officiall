import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { AboutPageContent } from "@/components/content/AboutPageContent";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "About Us",
  description:
    "Anokha Gifts creates thoughtful personalised gifts and photo frames, with support by email and WhatsApp.",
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
