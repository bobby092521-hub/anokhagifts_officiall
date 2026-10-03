"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const links = [
  { href: "/account", label: "Overview" },
  { href: "/account/orders", label: "My Orders", requiresOrders: true },
  { href: "/account/profile", label: "Profile" },
  { href: "/account/addresses", label: "Addresses" },
  { href: "/account/security", label: "Security" },
] as const;

function isLinkActive(pathname: string, href: string) {
  if (href === "/account") return pathname === "/account";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AccountSubnav({ showOrders = false }: { showOrders?: boolean }) {
  const pathname = usePathname();
  const visible = links.filter((item) => !("requiresOrders" in item) || showOrders);

  return (
    <nav aria-label="Account sections" className="mb-8 flex flex-wrap gap-2">
      {visible.map((item) => {
        const active = isLinkActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "btn-tap rounded-full border px-4 py-2 text-sm font-semibold transition",
              active
                ? "border-brand-blue bg-brand-blue text-white"
                : "border-soft-border bg-white text-charcoal hover:border-brand-blue/40",
            )}
            aria-current={active ? "page" : undefined}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
