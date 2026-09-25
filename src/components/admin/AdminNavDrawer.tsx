"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export type AdminNavItem = {
  href: string;
  label: string;
};

function isNavItemActive(pathname: string, href: string, allHrefs: string[]) {
  if (href === "/dashadmin") {
    return pathname === "/dashadmin";
  }

  const matches = pathname === href || pathname.startsWith(`${href}/`);
  if (!matches) return false;

  // Prefer the most specific (longest) matching nav item.
  const betterMatch = allHrefs.some(
    (other) =>
      other !== href &&
      other.length > href.length &&
      (pathname === other || pathname.startsWith(`${other}/`)),
  );
  return !betterMatch;
}

export function AdminNavDrawer({ items }: { items: AdminNavItem[] }) {
  const pathname = usePathname() || "/dashadmin";
  const [query, setQuery] = useState("");

  const allHrefs = useMemo(() => items.map((item) => item.href), [items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.href.toLowerCase().includes(q),
    );
  }, [items, query]);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <label className="sr-only" htmlFor="admin-nav-search">
        Search admin menu
      </label>
      <div className="relative">
        <span
          aria-hidden
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted"
        >
          ⌕
        </span>
        <input
          id="admin-nav-search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search menu…"
          className="btn-tap w-full rounded-brand-sm border border-soft-border bg-[#F8FAFC] py-2.5 pl-9 pr-3 text-sm text-charcoal outline-none transition placeholder:text-muted focus:border-brand-blue focus:bg-white focus:ring-2 focus:ring-brand-blue/20"
        />
      </div>

      <nav
        aria-label="Admin"
        className="mt-4 min-h-0 flex-1 space-y-1 overflow-y-auto pr-1"
      >
        {filtered.length === 0 ? (
          <p className="px-3 py-4 text-sm text-muted">No matching sections.</p>
        ) : (
          filtered.map((item) => {
            const active = isNavItemActive(pathname, item.href, allHrefs);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "btn-tap block rounded-brand-sm px-3 py-2 text-sm font-medium transition",
                  active
                    ? "bg-brand-blue text-white shadow-brand-sm"
                    : "text-charcoal hover:bg-warm-ivory-deep hover:text-brand-blue",
                )}
              >
                {item.label}
              </Link>
            );
          })
        )}
      </nav>
    </div>
  );
}
