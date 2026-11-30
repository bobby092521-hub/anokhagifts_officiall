"use client";

import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { PRIMARY_NAV, type NavItem } from "@/lib/navigation";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { cn } from "@/lib/utils";

const desktopLinkClass =
  "btn-tap inline-flex items-center whitespace-nowrap rounded-full px-2 py-2 text-xs font-medium text-charcoal transition hover:bg-warm-ivory-deep hover:text-brand-blue xl:px-2.5 xl:text-[0.8125rem] 2xl:px-3 2xl:text-sm";

function DesktopDropdown({ item }: { item: NavItem }) {
  if (!item.children?.length) {
    return (
      <Link href={item.href} className={desktopLinkClass}>
        {item.label}
      </Link>
    );
  }

  return (
    <div className="group relative shrink-0">
      <Link
        href={item.href}
        className={cn(desktopLinkClass, "gap-1")}
        aria-haspopup="true"
      >
        {item.label}
        <span aria-hidden className="text-[0.65rem] opacity-70">
          ▾
        </span>
      </Link>
      <div className="invisible absolute left-0 top-full z-50 max-h-[70vh] min-w-56 translate-y-2 overflow-y-auto rounded-brand-md border border-soft-border bg-white p-2 opacity-0 shadow-brand-md transition group-focus-within:visible group-focus-within:translate-y-1 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-1 group-hover:opacity-100">
        {item.children.map((child) => (
          <Link
            key={child.href}
            href={child.href}
            className="block whitespace-normal rounded-brand-sm px-3 py-2.5 text-sm text-charcoal hover:bg-warm-ivory-deep hover:text-brand-blue"
          >
            {child.label}
          </Link>
        ))}
      </div>
    </div>
  );
}

function CountBadge({ count }: { count: number }) {
  if (count <= 0) return null;
  const label = count > 99 ? "99+" : String(count);
  return (
    <span className="absolute -right-1 -top-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-gold px-1 text-[0.65rem] font-bold text-white">
      {label}
    </span>
  );
}

function OrdersIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden className="h-[1.15rem] w-[1.15rem]">
      <path
        d="M7 3.5h7.2L19 8.2V20a1.5 1.5 0 0 1-1.5 1.5h-10A1.5 1.5 0 0 1 6 20V5a1.5 1.5 0 0 1 1-1.5Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path d="M14 3.5V8h5" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M9 12h6M9 15.5h6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

function MyOrdersLink({ count }: { count: number }) {
  if (count <= 0) return null;
  return (
    <Link
      href="/account/orders"
      aria-label={`My Orders, ${count} ${count === 1 ? "order" : "orders"}`}
      title="My Orders"
      className="btn-tap relative inline-flex w-10 items-center justify-center rounded-full border border-soft-border bg-white text-brand-blue"
    >
      <OrdersIcon />
      <CountBadge count={count} />
    </Link>
  );
}

function UtilityLinks({
  cartCount,
  wishlistCount,
  orderCount,
}: {
  cartCount: number;
  wishlistCount: number;
  orderCount: number;
}) {
  return (
    <div className="hidden items-center gap-1.5 lg:flex">
      <Link
        href="/search"
        aria-label="Search"
        className="btn-tap inline-flex w-10 items-center justify-center rounded-full border border-soft-border bg-white text-sm font-semibold"
      >
        ⌕
      </Link>
      <Link
        href="/wishlist"
        aria-label={`Wishlist, ${wishlistCount} items`}
        className="btn-tap relative inline-flex w-10 items-center justify-center rounded-full border border-soft-border bg-white text-sm font-semibold"
      >
        <span aria-hidden>♡</span>
        <CountBadge count={wishlistCount} />
      </Link>
      <MyOrdersLink count={orderCount} />
      <Link
        href="/cart"
        aria-label={`Cart, ${cartCount} items`}
        className="btn-tap relative inline-flex w-10 items-center justify-center rounded-full border border-soft-border bg-white text-sm font-semibold"
      >
        <span aria-hidden>🛒</span>
        <CountBadge count={cartCount} />
      </Link>
    </div>
  );
}

function MobileUtilityLinks({
  cartCount,
  wishlistCount,
  orderCount,
}: {
  cartCount: number;
  wishlistCount: number;
  orderCount: number;
}) {
  return (
    <div className="flex items-center gap-1.5 lg:hidden">
      <Link
        href="/search"
        aria-label="Search"
        className="btn-tap inline-flex w-10 items-center justify-center rounded-full border border-soft-border bg-white text-sm font-semibold"
      >
        ⌕
      </Link>
      <Link
        href="/wishlist"
        aria-label={`Wishlist, ${wishlistCount} items`}
        className="btn-tap relative inline-flex w-10 items-center justify-center rounded-full border border-soft-border bg-white text-sm font-semibold"
      >
        <span aria-hidden>♡</span>
        <CountBadge count={wishlistCount} />
      </Link>
      <MyOrdersLink count={orderCount} />
      <Link
        href="/cart"
        aria-label={`Cart, ${cartCount} items`}
        className="btn-tap relative inline-flex w-10 items-center justify-center rounded-full border border-soft-border bg-white text-sm font-semibold"
      >
        <span aria-hidden>🛒</span>
        <CountBadge count={cartCount} />
      </Link>
    </div>
  );
}

export function Header({
  cartCount = 0,
  wishlistCount = 0,
  orderCount = 0,
}: {
  cartCount?: number;
  wishlistCount?: number;
  orderCount?: number;
}) {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const panelId = useId();

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    function onResize() {
      if (window.matchMedia("(min-width: 1024px)").matches) {
        setOpen(false);
      }
    }
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-soft-border bg-warm-ivory/95 backdrop-blur">
        <div className="container-brand flex min-h-[var(--header-height)] items-center gap-2 py-2 lg:gap-3 xl:gap-4">
          <div className="relative z-20 flex shrink-0 items-center gap-2 sm:gap-3">
            <button
              type="button"
              className="btn-tap inline-flex w-11 shrink-0 items-center justify-center rounded-full border border-soft-border bg-white text-lg text-charcoal lg:hidden"
              aria-expanded={open}
              aria-controls={panelId}
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen((value) => !value)}
            >
              <span aria-hidden>{open ? "✕" : "☰"}</span>
            </button>
            <BrandLogo size="md" priority onClick={() => setOpen(false)} />
          </div>

          <nav
            aria-label="Primary"
            className="relative z-10 hidden min-w-0 flex-1 items-center justify-center gap-0.5 overflow-x-auto overscroll-x-contain [-ms-overflow-style:none] [scrollbar-width:none] lg:flex xl:justify-end xl:gap-1 [&::-webkit-scrollbar]:hidden"
          >
            {PRIMARY_NAV.map((item) => (
              <DesktopDropdown key={item.href} item={item} />
            ))}
          </nav>

          <div className="relative z-20 shrink-0">
            <UtilityLinks
              cartCount={cartCount}
              wishlistCount={wishlistCount}
              orderCount={orderCount}
            />
          </div>

          <div className="relative z-20 ml-auto shrink-0 lg:hidden">
            <MobileUtilityLinks
              cartCount={cartCount}
              wishlistCount={wishlistCount}
              orderCount={orderCount}
            />
          </div>
        </div>
      </header>

      <div
        id={panelId}
        className={cn(
          "fixed inset-0 z-[60] lg:hidden",
          open ? "pointer-events-auto" : "pointer-events-none",
        )}
        aria-hidden={!open}
      >
        <button
          type="button"
          aria-label="Close menu overlay"
          className={cn(
            "absolute inset-0 bg-charcoal/45 transition-opacity duration-300",
            open ? "opacity-100" : "opacity-0",
          )}
          onClick={() => setOpen(false)}
        />
        <nav
          aria-label="Mobile"
          className={cn(
            "absolute bottom-0 left-0 top-0 flex w-[min(100%,22rem)] flex-col border-r border-soft-border bg-warm-ivory shadow-brand-lg transition-transform duration-300 ease-out",
            open ? "translate-x-0" : "-translate-x-full",
          )}
        >
          <div className="flex items-center justify-between border-b border-soft-border px-4 py-3">
            <BrandLogo size="sm" href={null} />
            <button
              type="button"
              className="btn-tap inline-flex w-11 items-center justify-center rounded-full border border-soft-border bg-white text-charcoal"
              aria-label="Close menu"
              onClick={() => setOpen(false)}
            >
              ✕
            </button>
          </div>
          <ul className="flex-1 overflow-y-auto px-3 py-3">
            {PRIMARY_NAV.map((item) => {
              const hasChildren = Boolean(item.children?.length);
              const isExpanded = expanded === item.href;
              return (
                <li key={item.href} className="border-b border-soft-border/70">
                  <div className="flex items-center gap-1">
                    <Link
                      href={item.href}
                      className="btn-tap flex-1 rounded-brand-sm px-3 py-3 font-medium text-charcoal hover:bg-white hover:text-brand-blue"
                      onClick={() => setOpen(false)}
                    >
                      {item.label}
                    </Link>
                    {hasChildren ? (
                      <button
                        type="button"
                        className="btn-tap inline-flex w-11 items-center justify-center rounded-brand-sm text-lg text-charcoal hover:bg-white"
                        aria-expanded={isExpanded}
                        aria-label={`${isExpanded ? "Collapse" : "Expand"} ${item.label}`}
                        onClick={() =>
                          setExpanded((current) =>
                            current === item.href ? null : item.href,
                          )
                        }
                      >
                        {isExpanded ? "−" : "+"}
                      </button>
                    ) : null}
                  </div>
                  {hasChildren && isExpanded ? (
                    <ul className="mb-2 ml-2 space-y-1 border-l border-soft-border pl-3">
                      {item.children!.map((child) => (
                        <li key={child.href}>
                          <Link
                            href={child.href}
                            className="btn-tap block rounded-brand-sm px-3 py-2.5 text-sm text-muted hover:bg-white hover:text-brand-blue"
                            onClick={() => setOpen(false)}
                          >
                            {child.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </li>
              );
            })}
          </ul>
          <div className="border-t border-soft-border p-4">
            {orderCount > 0 ? (
              <Link
                href="/account/orders"
                className="btn-tap mb-2 flex items-center justify-center gap-2 rounded-full border border-soft-border bg-white px-3 py-3 text-sm font-semibold text-brand-blue"
                onClick={() => setOpen(false)}
              >
                <OrdersIcon />
                My Orders
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-gold px-1 text-[0.65rem] font-bold text-white">
                  {orderCount > 99 ? "99+" : orderCount}
                </span>
              </Link>
            ) : null}
            <div className="grid grid-cols-2 gap-2">
              <Link
                href="/account"
                className="btn-tap rounded-full border border-soft-border bg-white px-3 py-3 text-center text-sm font-semibold"
                onClick={() => setOpen(false)}
              >
                Account
              </Link>
              <Link
                href="/wishlist"
                className="btn-tap rounded-full border border-soft-border bg-white px-3 py-3 text-center text-sm font-semibold"
                onClick={() => setOpen(false)}
              >
                Wishlist
              </Link>
            </div>
          </div>
        </nav>
      </div>
    </>
  );
}
