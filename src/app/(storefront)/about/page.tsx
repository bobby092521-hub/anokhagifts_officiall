import { cmsPageMetadata, PublishedCmsPage } from "@/components/content/PublishedCmsPage";

export async function generateMetadata() {
  return cmsPageMetadata("about", "/about");
}

export default async function AboutPage() {
  return <PublishedCmsPage slug="about" />;
}
