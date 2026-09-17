import { redirect } from "next/navigation";
import { safeCustomerNext } from "@/lib/auth/redirect";

type SearchParams = Promise<{ next?: string }>;

export default async function AccountLoginRedirect({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const next = safeCustomerNext(params.next);
  const query = next !== "/account" ? `?next=${encodeURIComponent(next)}` : "";
  redirect(`/login${query}`);
}
