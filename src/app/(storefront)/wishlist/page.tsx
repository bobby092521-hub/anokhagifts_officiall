import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { WishlistView } from "@/components/wishlist/WishlistView";
import { getSession } from "@/lib/auth/session";
import { isCustomerSession } from "@/lib/auth/rbac";
import { getWishlistView } from "@/lib/wishlist/service";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildPageMetadata({
  title: "Wishlist",
  description: "Saved gifts on your Anokha Gift wishlist.",
  path: "/wishlist",
  noIndex: true,
});

export default async function WishlistPage() {
  const session = await getSession();
  if (!isCustomerSession(session)) {
    redirect("/login?next=/wishlist");
  }

  const items = await getWishlistView(session!.userId);

  return (
    <div>
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Wishlist" }]} />
      <section className="container-brand pb-16 pt-4">
        <h1 className="font-heading text-hero text-brand-blue">Wishlist</h1>
        <p className="mt-2 text-muted">Gifts you have saved for later.</p>
        <div className="mt-10">
          <WishlistView items={items} />
        </div>
      </section>
    </div>
  );
}
