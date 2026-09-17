import { cmsPageMetadata, PublishedCmsPage } from "@/components/content/PublishedCmsPage";

export async function generateMetadata() {
  return cmsPageMetadata("privacy-policy", "/privacy-policy");
}

export default async function PrivacyPolicyPage() {
  return <PublishedCmsPage slug="privacy-policy" />;
}
