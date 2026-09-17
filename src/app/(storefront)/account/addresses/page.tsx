import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { AccountSubnav } from "@/components/account/AccountSubnav";
import { AddressManager } from "@/components/account/AddressManager";
import { requireCustomerSession } from "@/lib/auth/authorize";
import { prisma } from "@/lib/db/prisma";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Addresses",
  description: "Manage your shipping and billing addresses.",
  path: "/account/addresses",
  noIndex: true,
});

export default async function AccountAddressesPage() {
  const session = await requireCustomerSession();
  const addresses = await prisma.address.findMany({
    where: { userId: session.userId },
    orderBy: [{ isDefaultShipping: "desc" }, { updatedAt: "desc" }],
  });

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Account", href: "/account" },
          { label: "Addresses" },
        ]}
      />
      <section className="container-brand pb-20 pt-4">
        <h1 className="font-heading text-hero text-brand-blue">Addresses</h1>
        <p className="mt-3 max-w-2xl text-muted">
          Save delivery addresses for checkout. PIN codes must be 6 digits (India).
        </p>
        <AccountSubnav />
        <AddressManager addresses={addresses} />
      </section>
    </div>
  );
}
