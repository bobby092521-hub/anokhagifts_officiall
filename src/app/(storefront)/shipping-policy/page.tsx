import { cmsPageMetadata, PublishedCmsPage } from "@/components/content/PublishedCmsPage";

export async function generateMetadata() {
  return cmsPageMetadata("shipping-policy", "/shipping-policy");
}

export default async function ShippingPolicyPage() {
  return <PublishedCmsPage slug="shipping-policy" />;
}
