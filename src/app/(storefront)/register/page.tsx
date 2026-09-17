import Link from "next/link";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Create account",
  description: "Register for an Anokha Gift customer account.",
  path: "/register",
  noIndex: true,
});

export default function RegisterPage() {
  return (
    <div>
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Register" }]} />
      <section className="container-brand max-w-lg pb-20 pt-4">
        <h1 className="font-heading text-hero text-brand-blue">Create account</h1>
        <p className="mt-3 text-muted">
          Save addresses, track orders, and manage your profile in one place.
        </p>
        <div className="mt-8 rounded-brand-lg border border-soft-border bg-surface p-6 shadow-brand-sm">
          <RegisterForm />
        </div>
        <p className="mt-6 text-sm text-muted">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-brand-blue hover:underline">
            Sign in
          </Link>
        </p>
      </section>
    </div>
  );
}
