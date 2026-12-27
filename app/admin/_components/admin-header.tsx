"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ExternalLink } from "lucide-react";

import { Separator } from "@admin3/components/ui/separator";
import { SidebarTrigger } from "@admin3/components/ui/sidebar";
import { ThemeSwitcher } from "@admin3/app/(main)/dashboard/_components/header/theme-switcher";

const PAGE_TITLES: Record<string, string> = {
  "/admin": "Overview",
  "/admin/operations":"Rental operations",
  "/admin/bookings": "Bookings",
  "/admin/fleet": "Fleet / Vehicles",
  "/admin/invoices": "Invoices",
  "/admin/customers": "Customers",
  "/admin/staff": "Staff",
  "/admin/gps": "GPS Tracking",
  "/admin/contracts": "Contracts",
  "/admin/reports": "Reports",
  "/admin/settings": "Settings",
};

function getPageTitle(pathname: string): string {
  if (PAGE_TITLES[pathname]) return PAGE_TITLES[pathname];
  const match = Object.keys(PAGE_TITLES)
    .filter((key) => key !== "/admin")
    .find((key) => pathname.startsWith(key));
  return match ? PAGE_TITLES[match] : "Overview";
}

export function AdminHeader() {
  const pathname = usePathname() || "/admin";
  const title = getPageTitle(pathname);

  return (
    <header className="bg-background/80 sticky top-0 z-40 flex h-12 shrink-0 items-center gap-2 border-b backdrop-blur-md">
      <div className="flex w-full items-center justify-between gap-3 px-4 lg:px-6">
        <div className="flex min-w-0 items-center gap-1.5 lg:gap-2">
          <SidebarTrigger className="-ml-1" />
          <Separator
            orientation="vertical"
            className="mx-2 data-[orientation=vertical]:h-4 data-[orientation=vertical]:self-center"
          />
          <div className="flex min-w-0 items-baseline gap-2">
            <span className="truncate text-sm font-semibold">{title}</span>
            <span className="text-muted-foreground hidden truncate text-xs sm:inline">
              YP Auto Rental — Admin
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/"
            target="_blank"
            rel="noreferrer"
            className="border-border bg-background hover:bg-muted hidden h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors sm:inline-flex"
          >
            <ExternalLink className="size-3.5" />
            View Site
          </Link>
          <ThemeSwitcher />
          <span
            aria-hidden="true"
            className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#0B1F4B]"
          >
            <img
              src="/images/yp-mark-white.png"
              alt=""
              width={243}
              height={81}
              className="h-5 w-auto object-contain"
            />
          </span>
        </div>
      </div>
    </header>
  );
}
