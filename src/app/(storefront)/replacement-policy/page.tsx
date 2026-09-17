import { cmsPageMetadata, PublishedCmsPage } from "@/components/content/PublishedCmsPage";

export async function generateMetadata() {
  return cmsPageMetadata("replacement-policy", "/replacement-policy");
}

export default async function ReplacementPolicyPage() {
  return <PublishedCmsPage slug="replacement-policy" />;
}
