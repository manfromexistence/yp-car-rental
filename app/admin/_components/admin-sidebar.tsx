"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarCheck,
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
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@admin3/components/ui/sidebar";
import { useAppStore } from "@/store/useAppStore";

interface NavItem {
  title: string;
  url: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: "Operations",
    items: [
      { title: "Overview", url: "/admin", icon: LayoutDashboard },
      { title: "Bookings", url: "/admin/bookings", icon: CalendarCheck },
      { title: "Fleet / POS Desk", url: "/admin/fleet", icon: Car },
      { title: "Invoices", url: "/admin/invoices", icon: ReceiptText },
      { title: "GPS Tracking", url: "/admin/gps", icon: MapPin },
      { title: "Contracts", url: "/admin/contracts", icon: FileText },
    ],
  },
  {
    label: "People",
    items: [
      { title: "Customers", url: "/admin/customers", icon: Users },
      { title: "Staff", url: "/admin/staff", icon: UserCog },
    ],
  },
  {
    label: "Workspace",
    items: [
      { title: "Rental operations", url: "/admin/operations", icon: CalendarCheck },
      { title: "Reports", url: "/admin/reports", icon: ChartBar },
      { title: "Settings", url: "/admin/settings", icon: Settings },
      { title: "Website CMS", url: "/cms", icon: Globe },
    ],
  },
];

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
  const bookings = useAppStore((s) => s.bookings);
  const pendingBookings = bookings.filter(
    (b) => b.status === "Pending" || b.status === "Confirmed"
  ).length;

  return (
    <Sidebar {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              render={<Link href="/admin" prefetch={false} />}
              tooltip="YP Auto Rental — Admin"
            >
              <span
                aria-hidden="true"
                className="hidden size-8 shrink-0 items-center justify-center rounded-lg bg-[#0B1F4B] group-data-[collapsible=icon]:flex"
              >
                <img
                  src="/images/yp-mark-white.png"
                  alt=""
                  width={243}
                  height={81}
                  className="h-6 w-auto object-contain"
                />
              </span>
              <img
                src="/images/yp-logo.png"
                alt="YP Auto Rental"
                width={243}
                height={126}
                className="h-9 w-auto shrink-0 object-contain group-data-[collapsible=icon]:hidden"
              />
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        {NAV_GROUPS.map((group) => (
          <SidebarGroup key={group.label}>
            <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = isItemActive(pathname, item.url);
                  return (
                    <SidebarMenuItem key={item.url}>
                      <SidebarMenuButton
                        render={
                          <Link href={item.url} prefetch={false} />
                        }
                        isActive={active}
                        tooltip={item.title}
                      >
                        <Icon />
                        <span>{item.title}</span>
                      </SidebarMenuButton>
                      {item.url === "/admin/bookings" && pendingBookings > 0 && (
                        <SidebarMenuBadge className="rounded-full bg-[#1D5BFF]/10 text-[11px] font-semibold text-[#1D5BFF]">
                          {pendingBookings}
                        </SidebarMenuBadge>
                      )}
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              render={<Link href="/" prefetch={false} />}
              tooltip="View public website"
            >
              <ExternalLink />
              <span>View Public Site</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
        <div className="mt-1 flex items-center gap-2.5 rounded-lg border border-sidebar-border bg-sidebar-accent/50 p-2.5 group-data-[collapsible=icon]:hidden">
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
          <div className="min-w-0 leading-tight">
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
