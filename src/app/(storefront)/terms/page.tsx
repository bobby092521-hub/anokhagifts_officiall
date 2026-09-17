import { cmsPageMetadata, PublishedCmsPage } from "@/components/content/PublishedCmsPage";

export async function generateMetadata() {
  return cmsPageMetadata("terms", "/terms");
}

export default async function TermsPage() {
  return <PublishedCmsPage slug="terms" />;
}
