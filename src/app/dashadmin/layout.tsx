import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { getSession } from "@/lib/auth/session";
import { isAdminSession } from "@/lib/auth/permissions";

export const metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default async function DashadminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = (await headers()).get("x-ag-pathname") ?? "";
  if (pathname === "/dashadmin/login") {
    return children;
  }

  const session = await getSession();
  if (!isAdminSession(session)) {
    redirect("/dashadmin/login");
  }

  return <AdminShell session={session!}>{children}</AdminShell>;
}
