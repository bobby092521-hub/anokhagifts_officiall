import Link from "next/link";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { CustomerLoginForm } from "@/components/auth/CustomerLoginForm";
import { safeCustomerNext } from "@/lib/auth/redirect";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Sign in",
  description: "Sign in to your Anokha Gift account with email or mobile.",
  path: "/login",
  noIndex: true,
});

type SearchParams = Promise<{ next?: string }>;

export default async function LoginPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const next = safeCustomerNext(params.next);

  return (
    <div>
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Sign in" }]} />
      <section className="container-brand max-w-lg pb-20 pt-4">
        <h1 className="font-heading text-hero text-brand-blue">Sign in</h1>
        <p className="mt-3 text-muted">
          Use your email or mobile number and password to access your account.
        </p>
        <div className="mt-8 rounded-brand-lg border border-soft-border bg-surface p-6 shadow-brand-sm">
          <CustomerLoginForm nextPath={next} />
        </div>
        <p className="mt-6 text-sm text-muted">
          New here?{" "}
          <Link
            href={
              next && next !== "/account"
                ? `/register?next=${encodeURIComponent(next)}`
                : "/register"
            }
            className="font-semibold text-brand-blue hover:underline"
          >
            Create an account
          </Link>
        </p>
      </section>
    </div>
  );
}
