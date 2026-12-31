"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowUp,
  BarChart3,
  Bell,
  Calendar,
  CarFront,
  ChevronDown,
  ChevronRight,
  FileSignature,
  LayoutGrid,
  MapPin,
  MoreHorizontal,
  Settings,
  ShieldCheck,
  UserCog,
  Users,
} from "lucide-react";
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { cn } from "@/lib/utils";
import { YpHeaderLockup } from "./Logo";
import { YP_EASE } from "./motion";
import type { ScreenId } from "./types";

const TREND_DATA: Record<
  "This Month" | "Last Quarter" | "This Year",
  Array<{ label: string; bookings: number }>
> = {
  "This Month": [
    { label: "Dec 1", bookings: 12 },
    { label: "Dec 4", bookings: 18 },
    { label: "Dec 8", bookings: 15 },
    { label: "Dec 11", bookings: 21 },
    { label: "Dec 15", bookings: 19 },
    { label: "Dec 18", bookings: 26 },
    { label: "Dec 22", bookings: 34 },
  ],
  "Last Quarter": [
    { label: "Oct 1", bookings: 22 },
    { label: "Oct 15", bookings: 27 },
    { label: "Nov 1", bookings: 25 },
    { label: "Nov 15", bookings: 31 },
    { label: "Dec 1", bookings: 36 },
    { label: "Dec 15", bookings: 42 },
  ],
  "This Year": [
    { label: "Jan", bookings: 40 },
    { label: "Mar", bookings: 54 },
    { label: "May", bookings: 62 },
    { label: "Jul", bookings: 78 },
    { label: "Sep", bookings: 71 },
    { label: "Nov", bookings: 92 },
  ],
};

const PERIOD_KPIS: Record<
  "This Month" | "Last Quarter" | "This Year",
  { revenue: number; revDelta: string; bookings: number; bookDelta: string }
> = {
  "This Month": { revenue: 24860, revDelta: "12%", bookings: 132, bookDelta: "8%" },
  "Last Quarter": { revenue: 71420, revDelta: "19%", bookings: 386, bookDelta: "14%" },
  "This Year": { revenue: 284900, revDelta: "24%", bookings: 1492, bookDelta: "17%" },
};

export function AdminHomeScreen({
  extraBookingsCount,
  extraRevenue,
  onNavigate,
  onNotify,
}: {
  extraBookingsCount: number;
  extraRevenue: number;
  onNavigate: (screen: ScreenId) => void;
  onNotify: (msg: string) => void;
}) {
  const [period, setPeriod] = React.useState<"This Month" | "Last Quarter" | "This Year">(
    "This Month"
  );
  const [chartMounted, setChartMounted] = React.useState(false);

  React.useEffect(() => {
    setChartMounted(true);
  }, []);

  const metrics = PERIOD_KPIS[period];
  const displayRevenue = metrics.revenue + Math.round(extraRevenue);
  const displayBookings = metrics.bookings + extraBookingsCount;
  const chartData = TREND_DATA[period];

  return (
    <div className="flex h-full w-full flex-col bg-white">
      <header className="flex shrink-0 items-center justify-between px-4 pt-3 pb-2">
        <YpHeaderLockup />
        <button
          type="button"
          onClick={() => onNotify("Revenue is trending 12% ahead of last month.")}
          aria-label="Admin notifications"
          className="relative flex size-10 items-center justify-center rounded-full text-[#0B2253] hover:bg-slate-100"
        >
          <Bell className="size-5" />
          <span className="absolute top-2 right-2.5 size-2 rounded-full bg-rose-500 ring-2 ring-white" />
        </button>
      </header>

      <div className="no-scrollbar flex-1 overflow-y-auto px-4 pt-1 pb-4">
        <div className="flex items-center gap-3">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-[#0A1633] text-[15px] font-extrabold text-white">
            AD
          </div>
          <div>
            <h1 className="text-[19px] font-extrabold tracking-tight text-[#0A1633]">
              Welcome, Admin
            </h1>
            <p className="text-[12px] font-medium text-slate-500">Business Overview</p>
          </div>
        </div>

        {/* Period select */}
        <div className="relative mt-4">
          <select
            value={period}
            onChange={(e) =>
              setPeriod(e.target.value as "This Month" | "Last Quarter" | "This Year")
            }
            aria-label="Reporting period"
            className="h-10 w-full appearance-none rounded-xl border border-slate-200 bg-white pr-9 pl-3 text-[13px] font-semibold text-[#0A1633] outline-none focus:border-[#0E51D9]"
          >
            <option value="This Month">This Month</option>
            <option value="Last Quarter">Last Quarter</option>
            <option value="This Year">This Year</option>
          </select>
          <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-slate-500" />
        </div>

        {/* 2x2 KPI metrics */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: YP_EASE }}
          className="mt-3.5 grid grid-cols-2 gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5"
        >
          <div>
            <div className="tabular-nums text-[20px] font-extrabold text-[#0A1633]">
              ${displayRevenue.toLocaleString("en-US")}
            </div>
            <div className="mt-0.5 flex items-center gap-1 text-[11px] font-medium text-slate-500">
              <span>Total Revenue</span>
              <span className="inline-flex items-center font-bold text-emerald-600 tabular-nums">
                <ArrowUp className="size-3" />
                {metrics.revDelta}
              </span>
            </div>
          </div>
          <div>
            <div className="tabular-nums text-[20px] font-extrabold text-[#0A1633]">
              {displayBookings}
            </div>
            <div className="mt-0.5 flex items-center gap-1 text-[11px] font-medium text-slate-500">
              <span>Total Bookings</span>
              <span className="inline-flex items-center font-bold text-emerald-600 tabular-nums">
                <ArrowUp className="size-3" />
                {metrics.bookDelta}
              </span>
            </div>
          </div>
          <div className="border-t border-slate-200/70 pt-3">
            <div className="tabular-nums text-[20px] font-extrabold text-[#0A1633]">
              {38 + extraBookingsCount}
            </div>
            <div className="mt-0.5 text-[11px] font-medium text-slate-500">
              Active Rentals
            </div>
          </div>
          <div className="border-t border-slate-200/70 pt-3">
            <div className="tabular-nums text-[20px] font-extrabold text-[#0A1633]">
              24
            </div>
            <div className="mt-0.5 text-[11px] font-medium text-slate-500">
              Available Vehicles
            </div>
          </div>
        </motion.div>

        {/* Booking Trend Area Chart */}
        <div className="mt-4 rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-xs">
          <h2 className="text-[14px] font-extrabold text-[#0A1633]">Booking Trend</h2>
          <div className="mt-2 h-[155px] w-full">
            {chartMounted ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={chartData}
                  margin={{ top: 8, right: 6, left: -24, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="ypBookingFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0E51D9" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#0E51D9" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 10, fill: "#64748B" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 10, fill: "#94A3B8" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: 10,
                      border: "1px solid #E2E8F0",
                      fontSize: 12,
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="bookings"
                    stroke="#0E51D9"
                    strokeWidth={2.5}
                    fill="url(#ypBookingFill)"
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : null}
          </div>
        </div>
      </div>

      {/* Bottom Tab Bar */}
      <nav className="yp-safe-bottom flex shrink-0 items-center justify-around border-t border-slate-100 bg-white px-2 pt-2 pb-1.5">
        <button
          type="button"
          onClick={() => onNavigate("admin-home")}
          className="flex min-h-[44px] min-w-[60px] flex-col items-center justify-center gap-0.5 text-[#0E51D9]"
        >
          <LayoutGrid className="size-5 stroke-[2.4]" />
          <span className="text-[10px] font-bold">Dashboard</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate("customer-bookings")}
          className="flex min-h-[44px] min-w-[60px] flex-col items-center justify-center gap-0.5 text-slate-500 hover:text-slate-800"
        >
          <Calendar className="size-5" />
          <span className="text-[10px] font-medium">Bookings</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate("vehicle-list")}
          className="flex min-h-[44px] min-w-[60px] flex-col items-center justify-center gap-0.5 text-slate-500 hover:text-slate-800"
        >
          <CarFront className="size-5" />
          <span className="text-[10px] font-medium">Fleet</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate("admin-menu")}
          className="flex min-h-[44px] min-w-[60px] flex-col items-center justify-center gap-0.5 text-slate-500 hover:text-slate-800"
        >
          <MoreHorizontal className="size-5" />
          <span className="text-[10px] font-medium">More</span>
        </button>
      </nav>
    </div>
  );
}

export function AdminMenuScreen({
  onBack,
  onNavigate,
}: {
  onBack: () => void;
  onNavigate: (screen: ScreenId) => void;
}) {
  const menuItems = [
    {
      title: "Bookings",
      desc: "Manage reservations",
      href: "/admin/bookings",
      icon: Calendar,
      tint: "bg-[#ECF3FF] text-[#0E51D9]",
    },
    {
      title: "Vehicles",
      desc: "Add, edit and manage fleet",
      href: "/admin/fleet",
      icon: CarFront,
      tint: "bg-[#EEF4FF] text-[#0B43B8]",
    },
    {
      title: "Customers",
      desc: "Customer accounts and history",
      href: "/admin/customers",
      icon: Users,
      tint: "bg-[#F1EEFF] text-violet-600",
    },
    {
      title: "Staff",
      desc: "Team, roles and permissions",
      href: "/admin/staff",
      icon: UserCog,
      tint: "bg-[#EAF3FF] text-sky-600",
    },
    {
      title: "GPS Tracking",
      desc: "Live location and route history",
      href: "/admin/gps",
      icon: MapPin,
      tint: "bg-[#EAFBF0] text-emerald-600",
    },
    {
      title: "Contracts",
      desc: "Rental agreements and signatures",
      href: "/admin/contracts",
      icon: FileSignature,
      tint: "bg-[#EEF2FF] text-indigo-600",
    },
    {
      title: "Reports",
      desc: "Revenue, bookings and performance",
      href: "/admin/reports",
      icon: BarChart3,
      tint: "bg-[#ECF3FF] text-[#0E51D9]",
    },
    {
      title: "Settings",
      desc: "App and business configuration",
      href: "/admin/settings",
      icon: Settings,
      tint: "bg-slate-100 text-slate-700",
    },
  ];

  return (
    <div className="flex h-full w-full flex-col bg-white">
      <header className="relative flex shrink-0 items-center justify-center border-b border-slate-100 px-4 pt-3 pb-3">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to Admin Dashboard"
          className="absolute left-4 flex size-9 items-center justify-center rounded-full text-[#0A1633] hover:bg-slate-100"
        >
          <ArrowLeft className="size-5" />
        </button>
        <h1 className="text-[17px] font-extrabold tracking-tight text-[#0A1633]">
          Admin Menu
        </h1>
      </header>

      <div className="no-scrollbar flex-1 overflow-y-auto px-4 py-3">
        <div className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200/80 bg-white">
          {menuItems.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, delay: idx * 0.025, ease: YP_EASE }}
                whileTap={{ scale: 0.985 }}
              >
                <Link
                  href={item.href}
                  className="flex items-center gap-3 px-3.5 py-3 transition hover:bg-slate-50"
                >
                  <span
                    className={cn(
                      "flex size-10 shrink-0 items-center justify-center rounded-xl",
                      item.tint
                    )}
                  >
                    <Icon className="size-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-[14px] font-bold text-[#0A1633]">
                      {item.title}
                    </div>
                    <div className="truncate text-[11px] text-slate-500">
                      {item.desc}
                    </div>
                  </div>
                  <ChevronRight className="size-4 shrink-0 text-slate-400" />
                </Link>
              </motion.div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => onNavigate("role-select")}
          className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 text-[13px] font-bold text-[#0B2253] hover:bg-slate-100"
        >
          <ShieldCheck className="size-4 text-[#0E51D9]" />
          Switch Role
        </button>
      </div>
    </div>
  );
}
