import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { AccountSubnav } from "@/components/account/AccountSubnav";
import { ProfileForm } from "@/components/account/ProfileForm";
import { requireCustomerSession } from "@/lib/auth/authorize";
import { prisma } from "@/lib/db/prisma";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Profile",
  description: "Update your Anokha Gift profile.",
  path: "/account/profile",
  noIndex: true,
});

export default async function AccountProfilePage() {
  const session = await requireCustomerSession();
  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { firstName: true, lastName: true, mobile: true, email: true },
  });

  if (!user) {
    return null;
  }

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Account", href: "/account" },
          { label: "Profile" },
        ]}
      />
      <section className="container-brand pb-20 pt-4">
        <h1 className="font-heading text-hero text-brand-blue">Profile</h1>
        <p className="mt-3 text-muted">
          Update your name and mobile. Email is managed separately and cannot be changed here.
        </p>
        <AccountSubnav />
        <p className="mb-6 text-sm text-muted">
          Account email: <span className="font-semibold text-charcoal">{user.email ?? "—"}</span>
        </p>
        <ProfileForm
          firstName={user.firstName}
          lastName={user.lastName}
          mobile={user.mobile ?? ""}
        />
      </section>
    </div>
  );
}
