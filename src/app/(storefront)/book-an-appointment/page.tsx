import { cmsPageMetadata, PublishedCmsPage } from "@/components/content/PublishedCmsPage";

export async function generateMetadata() {
  return cmsPageMetadata("book-an-appointment", "/book-an-appointment");
}

export default async function BookAnAppointmentPage() {
  return <PublishedCmsPage slug="book-an-appointment" />;
}
