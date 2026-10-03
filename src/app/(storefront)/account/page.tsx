import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { AccountNav } from "@/components/account/AccountNav";
import { countCustomerOrders } from "@/lib/cart/counts";
import Link from "next/link";
import { Button, ButtonLink } from "@/components/ui/Button";
import { logoutAction } from "@/app/actions/auth";
import { requireCustomerSession } from "@/lib/auth/authorize";
import { prisma } from "@/lib/db/prisma";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "My account",
  description: "Manage your Anokha Gift account.",
  path: "/account",
  noIndex: true,
});

export default async function AccountPage() {
  const session = await requireCustomerSession();

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      email: true,
      emailVerifiedAt: true,
      _count: { select: { addresses: true } },
    },
  });

  const emailVerified = Boolean(user?.emailVerifiedAt);
  const orderCount = await countCustomerOrders(session.userId);

  return (
    <div>
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Account" }]} />
      <section className="container-brand pb-20 pt-4">
        <h1 className="font-heading text-hero text-brand-blue">Hello, {session.name}</h1>
        <AccountNav />
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-brand-lg border border-soft-border bg-surface p-6 shadow-brand-sm">
            <h2 className="font-heading text-2xl text-brand-blue">Account details</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div>
                <dt className="font-semibold text-charcoal">Email</dt>
                <dd className="text-muted">{user?.email ?? "—"}</dd>
              </div>
              <div>
                <dt className="font-semibold text-charcoal">Email verification</dt>
                <dd className={emailVerified ? "text-success" : "text-warning"}>
                  {emailVerified ? "Verified" : "Not verified yet"}
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-charcoal">Saved addresses</dt>
                <dd className="text-muted">{user?._count.addresses ?? 0}</dd>
              </div>
            </dl>
          </div>
          <div className="space-y-4">
            <LinkCard href="/account/profile" title="Profile" description="Update your name and mobile." />
            <LinkCard
              href="/account/addresses"
              title="Addresses"
              description="Manage shipping and billing addresses."
            />
            <LinkCard
              href="/account/security"
              title="Security"
              description="Change password and manage sessions."
            />
            {orderCount > 0 ? (
              <LinkCard
                href="/account/orders"
                title="My Orders"
                description={`${orderCount} ${orderCount === 1 ? "order" : "orders"} on your account. Open one to see the product, status, and what you paid.`}
              />
            ) : null}
            <div className="rounded-brand-lg border border-dashed border-soft-border bg-warm-ivory-deep p-6">
              <h2 className="font-heading text-xl text-brand-blue">Wishlist</h2>
              <p className="mt-2 text-sm text-muted">Coming soon</p>
            </div>
          </div>
        </div>
        <div className="mt-10 flex flex-wrap gap-3">
          <ButtonLink href="/shop" variant="secondary">
            Continue shopping
          </ButtonLink>
          <form action={logoutAction}>
            <input type="hidden" name="next" value="/" />
            <Button type="submit" variant="outline">
              Sign out
            </Button>
          </form>
        </div>
      </section>
    </div>
  );
}

function LinkCard({
  href,
  title,
  description,
}: {
  href: string;
  title: string;
  description: string;
}) {
  return (
    <Link
      href={href}
      className="block rounded-brand-lg border border-soft-border bg-surface p-6 shadow-brand-sm transition hover:border-brand-blue/40"
    >
      <h2 className="font-heading text-2xl text-brand-blue">{title}</h2>
      <p className="mt-2 text-sm text-muted">{description}</p>
    </Link>
  );
}
