import Image from "next/image";
import Link from "next/link";
import { AdminLoginForm } from "@/components/auth/AdminLoginForm";
import { BRAND } from "@/lib/brand";

export const metadata = {
  title: "Admin sign in",
  robots: { index: false, follow: false },
};

type SearchParams = Promise<{ next?: string }>;

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const nextPath =
    params.next && params.next.startsWith("/dashadmin")
      ? params.next
      : "/dashadmin";

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-warm-ivory via-white to-warm-ivory-deep px-4 py-12">
      <div className="w-full max-w-md rounded-brand-xl border border-soft-border bg-white p-8 shadow-brand-md">
        <div className="mb-6 flex items-center gap-3">
          <Image
            src="/anokhagift-logo.jpeg"
            alt="Anokha Gifts logo"
            width={48}
            height={48}
            className="h-12 w-12 rounded-full object-cover"
          />
          <div>
            <p className="font-heading text-2xl text-brand-blue">{BRAND.name}</p>
            <p className="text-sm text-muted">Admin sign in</p>
          </div>
        </div>
        <p className="mb-6 text-sm text-muted">
          Staff access only. Use your admin email and password.
        </p>
        <AdminLoginForm nextPath={nextPath} />
        <p className="mt-6 text-center text-sm text-muted">
          <Link href="/" className="font-semibold text-brand-blue hover:underline">
            Back to storefront
          </Link>
        </p>
      </div>
    </div>
  );
}
