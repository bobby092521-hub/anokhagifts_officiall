"use client";

import Link from "next/link";
import { useEffect, useEffectEvent, useId, useState } from "react";
import { BRAND } from "@/lib/brand";
import { logoutAction } from "@/app/actions/auth";
import { Button } from "@/components/ui/Button";
import {
  AdminNavDrawer,
  type AdminNavItem,
} from "@/components/admin/AdminNavDrawer";
import { cn } from "@/lib/utils";

export function AdminMobileNav({
  items,
  sessionName,
}: {
  items: AdminNavItem[];
  sessionName: string;
}) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  const onOpenChange = useEffectEvent((next: boolean) => {
    document.body.style.overflow = next ? "hidden" : "";
  });

  useEffect(() => {
    onOpenChange(open);
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    function onResize() {
      if (window.matchMedia("(min-width: 768px)").matches) {
        setOpen(false);
      }
    }
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <>
      <button
        type="button"
        className="btn-tap inline-flex h-10 w-10 items-center justify-center rounded-full border border-soft-border bg-white text-lg text-charcoal md:hidden"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={open ? "Close admin menu" : "Open admin menu"}
        onClick={() => setOpen((value) => !value)}
      >
        <span aria-hidden>{open ? "✕" : "☰"}</span>
      </button>

      <div
        id={panelId}
        className={cn(
          "fixed inset-0 z-[70] md:hidden",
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
        <aside
          className={cn(
            "absolute bottom-0 left-0 top-0 flex w-[min(100%,20rem)] flex-col border-r border-soft-border bg-white shadow-brand-lg transition-transform duration-300 ease-out",
            open ? "translate-x-0" : "-translate-x-full",
          )}
        >
          <div className="flex items-center justify-between border-b border-soft-border px-4 py-3">
            <div>
              <p className="font-heading text-xl text-brand-blue">{BRAND.name}</p>
              <p className="text-xs uppercase tracking-wider text-muted">Dashadmin</p>
            </div>
            <button
              type="button"
              className="btn-tap inline-flex h-10 w-10 items-center justify-center rounded-full border border-soft-border bg-white text-charcoal"
              aria-label="Close menu"
              onClick={() => setOpen(false)}
            >
              ✕
            </button>
          </div>

          <div className="flex min-h-0 flex-1 flex-col px-3 py-3">
            <AdminNavDrawer items={items} onNavigate={() => setOpen(false)} />
          </div>

          <div className="shrink-0 space-y-3 border-t border-soft-border px-4 py-4">
            <p className="text-sm text-muted">
              Signed in as{" "}
              <span className="font-semibold text-charcoal">{sessionName}</span>
            </p>
            <form action={logoutAction}>
              <input type="hidden" name="next" value="/dashadmin/login" />
              <Button type="submit" variant="outline" className="w-full">
                Sign out
              </Button>
            </form>
            <Link
              href="/"
              className="btn-tap inline-flex text-sm font-semibold text-brand-blue"
              onClick={() => setOpen(false)}
            >
              ← Storefront
            </Link>
          </div>
        </aside>
      </div>
    </>
  );
}
