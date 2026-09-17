import Link from "next/link";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Reset password",
  description: "Choose a new password for your Anokha Gift account.",
  path: "/reset-password",
  noIndex: true,
});

type SearchParams = Promise<{ token?: string }>;

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const token = params.token?.trim() ?? "";

  return (
    <div>
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Reset password" }]} />
      <section className="container-brand max-w-lg pb-20 pt-4">
        <h1 className="font-heading text-hero text-brand-blue">Reset password</h1>
        <p className="mt-3 text-muted">Enter a new password for your account.</p>
        <div className="mt-8 rounded-brand-lg border border-soft-border bg-surface p-6 shadow-brand-sm">
          <ResetPasswordForm token={token} />
        </div>
        <p className="mt-6 text-sm text-muted">
          <Link href="/login" className="font-semibold text-brand-blue hover:underline">
            Back to sign in
          </Link>
        </p>
      </section>
    </div>
  );
}
