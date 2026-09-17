import Link from "next/link";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Forgot password",
  description: "Request a password reset link for your Anokha Gift account.",
  path: "/forgot-password",
  noIndex: true,
});

export default function ForgotPasswordPage() {
  return (
    <div>
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Forgot password" }]} />
      <section className="container-brand max-w-lg pb-20 pt-4">
        <h1 className="font-heading text-hero text-brand-blue">Forgot password</h1>
        <p className="mt-3 text-muted">
          Enter your account email. For your security, we show the same message whether or not
          an account exists.
        </p>
        <div className="mt-8 rounded-brand-lg border border-soft-border bg-surface p-6 shadow-brand-sm">
          <ForgotPasswordForm />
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
