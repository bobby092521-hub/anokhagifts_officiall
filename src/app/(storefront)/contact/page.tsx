import { cmsPageMetadata, PublishedCmsPage } from "@/components/content/PublishedCmsPage";

export async function generateMetadata() {
  return cmsPageMetadata("contact", "/contact");
}

export default async function ContactPage() {
  return <PublishedCmsPage slug="contact" showContactNotice />;
}
