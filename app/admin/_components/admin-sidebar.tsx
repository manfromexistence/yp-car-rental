"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarCheck,
  CalendarClock,
  Car,
  ChartBar,
  ExternalLink,
  FileText,
  Globe,
  LayoutDashboard,
  MapPin,
  ReceiptText,
  Settings,
  UserCog,
  Users,
} from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@admin3/components/ui/sidebar";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store/useAppStore";

interface NavItem {
  title: string;
  url: string;
  icon: React.ComponentType<{ className?: string }>;
  /** Shown in the collapsed tooltip / title attribute. */
  hint?: string;
  /** Live count badge driven by the shared workspace store. */
  badge?: "bookings";
  /** External / visual editor destination (gets an "Editor" tag). */
  editor?: boolean;
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: "Main",
    items: [
      { title: "Edit Website", url: "/cms", icon: Globe, editor: true, hint: "Change text & photos on the website" },
      { title: "Overview", url: "/admin", icon: LayoutDashboard, hint: "Today's numbers at a glance" },
      { title: "Bookings", url: "/admin/bookings", icon: CalendarCheck, badge: "bookings", hint: "Reservations & status updates" },
      { title: "Our Cars & Counter", url: "/admin/fleet", icon: Car, hint: "Walk-in rentals & the vehicle list" },
    ],
  },
  {
    label: "Daily Operations",
    items: [
      {
        title: "Schedules & Pricing",
        url: "/admin/operations",
        icon: CalendarClock,
        hint: "Pricing, coupons, blocked dates & inspections",
      },
      { title: "Live Car Tracking", url: "/admin/gps", icon: MapPin, hint: "Where each car is right now" },
      { title: "Contracts", url: "/admin/contracts", icon: FileText, hint: "Rental agreements & signatures" },
      { title: "Invoices", url: "/admin/invoices", icon: ReceiptText, hint: "Receipts & billing history" },
    ],
  },
  {
    label: "People",
    items: [
      { title: "Customers", url: "/admin/customers", icon: Users, hint: "Renter accounts & history" },
      { title: "Team", url: "/admin/staff", icon: UserCog, hint: "Staff accounts, roles & duties" },
    ],
  },
  {
    label: "Website & Settings",
    items: [
      { title: "Reports", url: "/admin/reports", icon: ChartBar, hint: "How the business is doing" },
      { title: "Settings", url: "/admin/settings", icon: Settings, hint: "Business info & rental rules" },
    ],
  },
];

const ITEM_BASE =
  "h-9 w-full gap-2 whitespace-nowrap rounded-lg px-2 py-2 text-sm";
const ITEM_IDLE =
  "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground";
const ITEM_ACTIVE =
  "bg-blue-600/15 font-semibold text-blue-600 ring-1 ring-blue-500/30 ring-inset dark:text-blue-400";

function isItemActive(pathname: string, url: string): boolean {
  if (url === "/admin") {
    return pathname === "/admin" || pathname === "/admin/";
  }
  return pathname === url || pathname.startsWith(`${url}/`);
}

export function AdminSidebar({
  ...props
}: React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname() || "/admin";
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => {
    setMounted(true);
  }, []);
  const bookings = useAppStore((s) => s.bookings);
  const pendingBookings = bookings.filter(
    (b) => b.status === "Pending" || b.status === "Confirmed" || b.status === "Active"
  ).length;

  return (
    <Sidebar {...props}>
      <SidebarHeader className="border-sidebar-border/60 h-14 justify-center border-b px-2 py-0 group-data-[collapsible=icon]:px-0">
        <Link
          href="/admin"
          prefetch={false}
          aria-label="YP Auto Rental — Admin Desk"
          className="flex h-11 w-full items-center gap-2 rounded-lg px-2 transition-colors hover:bg-sidebar-accent group-data-[collapsible=icon]:mx-auto group-data-[collapsible=icon]:h-10 group-data-[collapsible=icon]:w-10 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0"
        >
          <span className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gradient-to-br from-[#1D5BFF] to-[#2F6BFF]">
            <img
              src="/images/yp-mark-white.png"
              alt=""
              width={243}
              height={81}
              className="h-5 w-auto shrink-0 object-contain"
            />
          </span>
          <span className="flex min-w-0 flex-col leading-tight group-data-[collapsible=icon]:hidden">
            <span className="text-sm font-semibold whitespace-nowrap text-foreground">
              YP Auto Rental
            </span>
            <span className="text-muted-foreground text-xs whitespace-nowrap">
              Admin Desk
            </span>
          </span>
        </Link>
      </SidebarHeader>

      <SidebarContent className="py-1.5">
        {NAV_GROUPS.map((group) => (
          <SidebarGroup
            key={group.label}
            className="px-2 py-1.5 group-data-[collapsible=icon]:px-2"
          >
            <SidebarGroupLabel className="text-muted-foreground/70 h-7 px-2 text-[11px] font-medium tracking-wider uppercase">
              {group.label}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="gap-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = isItemActive(pathname, item.url);
                  const showBadge = item.badge === "bookings" && pendingBookings > 0;
                  return (
                    <SidebarMenuItem key={item.url}>
                      <SidebarMenuButton
                        render={<Link href={item.url} prefetch={false} />}
                        tooltip={
                          mounted
                            ? item.hint
                              ? `${item.title} — ${item.hint}`
                              : item.title
                            : undefined
                        }
                        aria-current={active ? "page" : undefined}
                        className={cn(ITEM_BASE, active ? ITEM_ACTIVE : ITEM_IDLE)}
                      >
                        <Icon className="size-4 shrink-0" />
                        <span className="truncate whitespace-nowrap">{item.title}</span>
                        {showBadge && (
                          <span className="ml-auto inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-[#1D5BFF] px-1.5 text-[10px] leading-none font-semibold text-white tabular-nums">
                            {pendingBookings}
                          </span>
                        )}
                        {item.editor && (
                          <span className="ml-auto inline-flex h-5 shrink-0 items-center rounded-full bg-[#1D5BFF]/10 px-1.5 text-[10px] font-semibold tracking-wide text-[#1D5BFF] uppercase">
                            Editor
                          </span>
                        )}
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="border-sidebar-border/60 gap-1.5 border-t px-2 py-2.5 group-data-[collapsible=icon]:px-1.5">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              render={<Link href="/" prefetch={false} target="_blank" rel="noreferrer" />}
              tooltip={mounted ? "View Public Site" : undefined}
              className={cn(ITEM_BASE, ITEM_IDLE, "group-data-[collapsible=icon]:mx-auto")}
            >
              <ExternalLink className="size-4 shrink-0" />
              <span className="truncate whitespace-nowrap">View Public Site</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
        <div className="border-sidebar-border bg-sidebar-accent/40 flex items-center gap-2 rounded-xl border p-2 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:border-0 group-data-[collapsible=icon]:bg-transparent group-data-[collapsible=icon]:p-0">
          <span
            aria-hidden="true"
            className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#0B1F4B] ring-2 ring-white/10"
          >
            <img
              src="/images/yp-mark-white.png"
              alt=""
              width={243}
              height={81}
              className="h-5 w-auto max-w-full shrink-0 object-contain"
            />
          </span>
          <div className="min-w-0 leading-tight group-data-[collapsible=icon]:hidden">
            <p className="truncate text-xs font-semibold">YP Operations Admin</p>
            <p className="text-muted-foreground truncate text-[11px]">
              ops@ypautorental.com
            </p>
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
