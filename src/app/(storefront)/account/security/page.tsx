import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { AccountSubnav } from "@/components/account/AccountSubnav";
import { ChangePasswordForm, SessionsPanel } from "@/components/account/SecurityPanel";
import { requireCustomerSession } from "@/lib/auth/authorize";
import { listActiveSessions } from "@/lib/auth/session";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Security",
  description: "Password and active sessions for your Anokha Gift account.",
  path: "/account/security",
  noIndex: true,
});

export default async function AccountSecurityPage() {
  const session = await requireCustomerSession();
  const rows = await listActiveSessions(session.userId);

  const sessions = rows.map((row) => ({
    sessionJti: row.sessionJti,
    ipAddress: row.ipAddress,
    userAgent: row.userAgent,
    lastSeenAt: row.lastSeenAt,
    createdAt: row.createdAt,
    isCurrent: row.sessionJti === session.sessionJti,
  }));

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Account", href: "/account" },
          { label: "Security" },
        ]}
      />
      <section className="container-brand pb-20 pt-4">
        <h1 className="font-heading text-hero text-brand-blue">Security</h1>
        <p className="mt-3 text-muted">Keep your account secure with a strong password.</p>
        <AccountSubnav />
        <div className="space-y-12">
          <div>
            <h2 className="font-heading text-2xl text-brand-blue">Change password</h2>
            <div className="mt-6 rounded-brand-lg border border-soft-border bg-surface p-6 shadow-brand-sm">
              <ChangePasswordForm />
            </div>
          </div>
          <div>
            <h2 className="font-heading text-2xl text-brand-blue">Active sessions</h2>
            <div className="mt-6 rounded-brand-lg border border-soft-border bg-surface p-6 shadow-brand-sm">
              <SessionsPanel sessions={sessions} />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
