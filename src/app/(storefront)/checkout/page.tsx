import { redirect } from "next/navigation";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Checkout",
  description: "Order Anokha Gifts on WhatsApp.",
  path: "/checkout",
  noIndex: true,
});

export default function CheckoutPage() {
  redirect("/cart");
}
