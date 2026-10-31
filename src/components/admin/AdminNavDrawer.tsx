"use client";

import Link from "next/link";
import { useId, useMemo, useState } from "react";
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

type AdminNavGroup = {
  title: string;
  items: AdminNavItem[];
};

function groupNavItems(items: AdminNavItem[]): AdminNavGroup[] {
  const buckets: Record<string, AdminNavItem[]> = {
    Overview: [],
    Catalogue: [],
    Personalization: [],
    Content: [],
    Commerce: [],
    System: [],
  };

  for (const item of items) {
    if (item.href === "/dashadmin") {
      buckets.Overview.push(item);
    } else if (item.href.startsWith("/dashadmin/catalogue")) {
      buckets.Catalogue.push(item);
    } else if (item.href.startsWith("/dashadmin/personalization")) {
      buckets.Personalization.push(item);
    } else if (item.href.startsWith("/dashadmin/content")) {
      buckets.Content.push(item);
    } else if (
      item.href.startsWith("/dashadmin/orders") ||
      item.href.startsWith("/dashadmin/production") ||
      item.href.startsWith("/dashadmin/fulfilment") ||
      item.href.startsWith("/dashadmin/refunds") ||
      item.href.startsWith("/dashadmin/payments") ||
      item.href.startsWith("/dashadmin/notifications")
    ) {
      buckets.Commerce.push(item);
    } else {
      buckets.System.push(item);
    }
  }

  return Object.entries(buckets)
    .filter(([, groupItems]) => groupItems.length > 0)
    .map(([title, groupItems]) => ({ title, items: groupItems }));
}

export function AdminNavDrawer({
  items,
  onNavigate,
}: {
  items: AdminNavItem[];
  onNavigate?: () => void;
}) {
  const pathname = usePathname() || "/dashadmin";
  const [query, setQuery] = useState("");
  const searchId = useId();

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

  const groups = useMemo(() => groupNavItems(filtered), [filtered]);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <label className="sr-only" htmlFor={searchId}>
        Search admin menu
      </label>
      <div className="relative shrink-0">
        <span
          aria-hidden
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted"
        >
          ⌕
        </span>
        <input
          id={searchId}
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search menu…"
          className="btn-tap w-full rounded-brand-sm border border-soft-border bg-[#F8FAFC] py-2.5 pl-9 pr-3 text-sm text-charcoal outline-none transition placeholder:text-muted focus:border-brand-blue focus:bg-white focus:ring-2 focus:ring-brand-blue/20"
        />
      </div>

      <nav
        aria-label="Admin"
        className="mt-4 min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain pr-1"
      >
        {groups.length === 0 ? (
          <p className="px-3 py-4 text-sm text-muted">No matching sections.</p>
        ) : (
          groups.map((group) => (
            <div key={group.title}>
              <p className="px-3 pb-1 text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-muted">
                {group.title}
              </p>
              <div className="space-y-1">
                {group.items.map((item) => {
                  const active = isNavItemActive(pathname, item.href, allHrefs);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      onClick={onNavigate}
                      className={cn(
                        "btn-tap block rounded-brand-sm px-3 py-2.5 text-sm font-medium transition",
                        active
                          ? "bg-brand-blue text-white shadow-brand-sm"
                          : "text-charcoal hover:bg-warm-ivory-deep hover:text-brand-blue",
                      )}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </nav>
    </div>
  );
}
