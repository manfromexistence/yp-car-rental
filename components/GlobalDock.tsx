"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Dock, DockIcon } from "@/components/ui/dock";
import {
  Globe,
  Home,
  LayoutDashboard,
  Palette,
  ShoppingBag,
  Sparkles,
  UserCog,
  Wand2,
} from "lucide-react";

const installed = new Set(process.env.NEXT_PUBLIC_DOCK_SANDBOXES?.split(","));
const routes = [
  { href: "/", label: "Home", icon: Home },
  { href: "/cms", label: "Visual CMS", icon: Globe },
  { optional: true, href: "/spylt-recreate", label: "Spylt", icon: Sparkles },
  { href: "/heath", label: "Health (Vitalis)", icon: Wand2 },
  { optional: true, href: "/mono", label: "Mono", icon: ShoppingBag },
  { optional: true, href: "/theme", label: "Tweakcn Theme", icon: Palette },
  { href: "/admin", label: "YP Admin", icon: LayoutDashboard },
  { optional: true, href: "/admin2", label: "Admin2", icon: UserCog },
  { optional: true, href: "/admin3", label: "Admin3 (Studio)", icon: UserCog },
].filter(route => !route.optional || installed.has(route.href));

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
      className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 text-foreground"
      data-dev-dock="true"
      title="Dev dock — press Ctrl+Shift+D to toggle"
    >
      <Dock className="max-[520px]:max-w-[calc(100vw-1rem)] max-[520px]:justify-start max-[520px]:overflow-x-auto max-[520px]:gap-1">
        {routes.map((r) => {
          const Icon = r.icon;
          const active = normalizePath(pathname) === r.href ||
            (r.href === "/heath" && normalizePath(pathname) === "/health") ||
            (r.href === "/admin" && pathname.startsWith("/admin/"));
          return (
            <DockIcon key={r.href} className="shrink-0">
              <Link
                href={r.href}
                aria-label={r.label}
                title={r.label}
                aria-current={active ? "page" : undefined}
                className={active ? "text-[#1D5BFF]" : undefined}
              >
                <Icon className="h-full w-full" />
              </Link>
            </DockIcon>
          );
        })}
      </Dock>
    </div>
  );
}
