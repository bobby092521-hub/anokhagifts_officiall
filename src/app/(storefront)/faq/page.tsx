import { cmsPageMetadata, PublishedCmsPage } from "@/components/content/PublishedCmsPage";

export async function generateMetadata() {
  return cmsPageMetadata("faq", "/faq");
}

export default async function FaqPage() {
  return <PublishedCmsPage slug="faq" />;
}
