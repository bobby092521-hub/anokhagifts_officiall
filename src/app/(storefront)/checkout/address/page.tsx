import Link from "next/link";
import { redirect } from "next/navigation";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { CheckoutProgress } from "@/components/checkout/CheckoutProgress";
import { CheckoutAddressForm } from "@/components/checkout/CheckoutAddressForm";
import { resolveCartIdentity } from "@/lib/cart/context";
import { validateCheckoutEligibility } from "@/lib/checkout/eligibility";
import { prisma } from "@/lib/db/prisma";
import { getSession } from "@/lib/auth/session";
import { isCustomerSession } from "@/lib/auth/permissions";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const metadata = buildPageMetadata({
  title: "Checkout address",
  description: "Shipping and billing details.",
  path: "/checkout/address",
  noIndex: true,
});

export default async function CheckoutAddressPage() {
  const identity = await resolveCartIdentity();
  const eligibility = await validateCheckoutEligibility(identity);
  if (!eligibility.ok) redirect("/checkout");

  const session = await getSession();
  const savedAddresses = isCustomerSession(session)
    ? await prisma.address.findMany({
        where: { userId: session!.userId },
        orderBy: [{ isDefaultShipping: "desc" }, { updatedAt: "desc" }],
        take: 20,
      })
    : [];

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Checkout", href: "/checkout" },
          { label: "Address" },
        ]}
      />
      <section className="container-brand pb-20 pt-4">
        <CheckoutProgress step="address" />
        <h1 className="font-heading text-hero text-brand-blue">Delivery details</h1>
        <p className="mt-3 max-w-2xl text-muted">
          Enter contact and address information. Totals are calculated on the server in the next
          step.
        </p>
        <div className="mt-8">
          <CheckoutAddressForm savedAddresses={savedAddresses} />
        </div>
        <p className="mt-6 text-sm text-muted">
          <Link href="/cart" className="font-semibold text-brand-blue hover:underline">
            ← Back to cart
          </Link>
        </p>
      </section>
    </div>
  );
}
