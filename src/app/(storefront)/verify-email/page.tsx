import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { VerifyEmailForm } from "@/components/auth/VerifyEmailForm";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Verify email",
  description: "Confirm your email address for your Anokha Gift account.",
  path: "/verify-email",
  noIndex: true,
});

type SearchParams = Promise<{ token?: string }>;

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const token = params.token?.trim() ?? "";

  return (
    <div>
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Verify email" }]} />
      <section className="container-brand max-w-lg pb-20 pt-4">
        <h1 className="font-heading text-hero text-brand-blue">Verify email</h1>
        <p className="mt-3 text-muted">
          We are confirming your email address. This may take a moment.
        </p>
        <div className="mt-8 rounded-brand-lg border border-soft-border bg-surface p-6 shadow-brand-sm">
          <VerifyEmailForm token={token} />
        </div>
      </section>
    </div>
  );
}
