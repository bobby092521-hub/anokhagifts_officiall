import { redirect } from "next/navigation";

export default function CheckoutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Online checkout is disabled — orders go through WhatsApp.
  redirect("/cart");
  return children;
}
