"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard } from "lucide-react";

/** Routes where the dock is hidden by default for a production-ready client view. */
function normalizePath(pathname: string): string {
  if (pathname.length > 1 && pathname.endsWith("/")) {
    return pathname.slice(0, -1);
  }
  return pathname;
}

function hideByDefault(pathname: string): boolean {
  const p = normalizePath(pathname);
  return (
    /^\/(staff|customer|fleet|sign-in|sign-up|access-denied)(\/|$)/.test(p) ||
    p === "/cms" ||
    p === "/cms-preview" ||
    p.startsWith("/cms/") ||
    p === "/admin" ||
    p.startsWith("/admin/")
  );
}

export default function GlobalDock() {
  const pathname = usePathname() || "/";
  const [override, setOverride] = useState<boolean | null>(null);

  // Reset manual toggle when navigating to another route.
  useEffect(() => {
    setOverride(null);
  }, [pathname]);

  // Support ?dev=1 (force show) and ?dev=0 (force hide).
  useEffect(() => {
    if (typeof window === "undefined") return;
    const dev = new URLSearchParams(window.location.search).get("dev");
    if (dev === "1") setOverride(true);
    if (dev === "0") setOverride(false);
  }, []);

  // Ctrl+Shift+D toggles the dock on any route.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.ctrlKey &&
        event.shiftKey &&
        !event.altKey &&
        !event.metaKey &&
        event.key.toLowerCase() === "d"
      ) {
        event.preventDefault();
        setOverride((prev) => !(prev ?? !hideByDefault(pathname)));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [pathname]);

  const visible = override ?? !hideByDefault(pathname);
  if (!visible) return null;

  return (
    <div
      className="fixed right-3 bottom-[calc(88px+env(safe-area-inset-bottom,0px))] z-50 md:right-auto md:bottom-4 md:left-1/2 md:-translate-x-1/2"
      data-dev-dock="true"
    >
      <Link
        href="/admin"
        aria-label="Open Admin Panel"
        title="Open Admin Panel"
        className="inline-flex h-10 items-center gap-2 rounded-full border border-white/15 bg-[#0B1F4B] px-3.5 text-xs font-semibold text-white shadow-[0_10px_30px_rgba(11,31,75,0.35)] transition-transform hover:scale-[1.03] active:scale-95 md:h-12 md:px-5 md:text-sm"
      >
        <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
        Admin
      </Link>
    </div>
  );
}
