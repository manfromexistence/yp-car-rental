"use client";

import * as React from "react";
import Link from "next/link";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowRight,
  CalendarCheck,
  Car,
  CircleCheck,
  DollarSign,
  Globe,
  MapPin,
  Plus,
} from "lucide-react";

import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@admin3/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@admin3/components/ui/chart";
import { computeAdminKpis, buildAdminTimeSeries, type ChartTimeRange } from "@/lib/rental-logic";
import { BlurFade } from "@/components/ui/blur-fade";
import { useAppStore } from "@/store/useAppStore";
import { formatCurrency } from "@/lib/utils";

import { KpiCard, PageHeader, StatusBadge } from "../_components/view-kit";

const RANGES: ChartTimeRange[] = ["7D", "30D", "90D"];

const revenueConfig = {
  revenue: { label: "Revenue", color: "#1d5bff" },
} satisfies ChartConfig;

const bookingConfig = {
  bookings: { label: "Bookings", color: "#f59e0b" },
} satisfies ChartConfig;

export function OverviewView() {
  const bookings = useAppStore((s) => s.bookings);
  const vehicles = useAppStore((s) => s.vehicles);
  const customers = useAppStore((s) => s.customers);
  const staff = useAppStore((s) => s.staffMembers);
  const [range, setRange] = React.useState<ChartTimeRange>("30D");

  const kpis = React.useMemo(
    () => computeAdminKpis(bookings, vehicles),
    [bookings, vehicles]
  );

  const series = React.useMemo(
    () => buildAdminTimeSeries(bookings, range),
    [bookings, range]
  );

  const recentBookings = React.useMemo(
    () => [...bookings].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5),
    [bookings]
  );

  const activeVehicles = vehicles.filter((v) => v.status === "Rented").length;
  const availableVehiclesCount = vehicles.filter((v) => v.status === "Available").length;

  return (
    <div className="@container/main flex flex-col gap-4 md:gap-6">
      <PageHeader
        title="Overview"
        description="Nextkeysauto Miami operations — live revenue, bookings, fleet and customer pulse."
      >
        <Link
          href="/admin/fleet"
          className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#0B1F4B] px-3 text-xs font-semibold whitespace-nowrap text-white transition-colors hover:bg-[#122D69]"
        >
          <Plus className="size-3.5" />
          New Booking (POS)
        </Link>
        <Link
          href="/admin/gps"
          className="border-border bg-background hover:bg-muted inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold whitespace-nowrap transition-colors"
        >
          <MapPin className="size-3.5" />
          Open GPS
        </Link>
        <Link
          href="/cms"
          className="border-border bg-background hover:bg-muted inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold whitespace-nowrap transition-colors"
        >
          <Globe className="size-3.5" />
          Edit Website (CMS)
        </Link>
      </PageHeader>

      <BlurFade blur="0px" offset={6} className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Revenue"
          value={formatCurrency(kpis.totalRevenue, false)}
          hint={`${kpis.revenueGrowthPercent}% vs previous 30 days · Miami fleet`}
          icon={DollarSign}
          accent="blue"
        />
        <KpiCard
          label="Bookings"
          value={kpis.totalBookings.toLocaleString("en-US")}
          hint={`${kpis.bookingGrowthPercent}% vs previous 30 days · all channels`}
          icon={CalendarCheck}
          accent="amber"
        />
        <KpiCard
          label="Active Rentals"
          value={kpis.activeRentals.toLocaleString("en-US")}
          hint={`${activeVehicles} store-listed vehicles currently out on rent`}
          icon={Car}
          accent="navy"
        />
        <KpiCard
          label="Available"
          value={kpis.availableVehicles.toLocaleString("en-US")}
          hint={`${availableVehiclesCount} vehicles marked available in this workspace`}
          icon={CircleCheck}
          accent="green"
        />
      </BlurFade>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Revenue Trend</CardTitle>
            <CardDescription>
              Gross rental revenue
            </CardDescription>
            <CardAction>
              <div className="bg-muted inline-flex rounded-lg p-0.5">
                {RANGES.map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRange(r)}
                    className={
                      r === range
                        ? "bg-background text-foreground rounded-md px-2.5 py-1 text-xs font-semibold shadow-sm"
                        : "text-muted-foreground hover:text-foreground rounded-md px-2.5 py-1 text-xs font-medium"
                    }
                  >
                    {r}
                  </button>
                ))}
              </div>
            </CardAction>
          </CardHeader>
          <CardContent>
            <ChartContainer config={revenueConfig} className="aspect-auto h-64 w-full">
              <AreaChart data={series} margin={{ left: 4, right: 8, top: 8, bottom: 0 }}>
                <defs>
                  <linearGradient id="ypRevenueFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--color-revenue)" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="var(--color-revenue)" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} strokeOpacity={0.5} />
                <XAxis
                  dataKey="label"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  minTickGap={24}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  width={48}
                  tickFormatter={(v: number) => `$${Math.round(v / 1000)}k`}
                />
                <ChartTooltip
                  cursor={false}
                  content={
                    <ChartTooltipContent
                      indicator="line"
                      formatter={(value) => (
                        <span className="font-semibold">
                          {formatCurrency(Number(value), false)}
                        </span>
                      )}
                    />
                  }
                />
                <Area
                  dataKey="revenue"
                  type="natural"
                  fill="url(#ypRevenueFill)"
                  stroke="var(--color-revenue)"
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Booking Trend</CardTitle>
            <CardDescription>
              Completed and confirmed
            </CardDescription>
            <CardAction>
              <span className="text-muted-foreground text-xs font-medium">
                {range} window
              </span>
            </CardAction>
          </CardHeader>
          <CardContent>
            <ChartContainer config={bookingConfig} className="aspect-auto h-64 w-full">
              <BarChart data={series} margin={{ left: 4, right: 8, top: 8, bottom: 0 }}>
                <CartesianGrid vertical={false} strokeOpacity={0.5} />
                <XAxis
                  dataKey="label"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  minTickGap={24}
                />
                <YAxis tickLine={false} axisLine={false} width={32} />
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent indicator="dashed" />}
                />
                <Bar
                  dataKey="bookings"
                  fill="var(--color-bookings)"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={42}
                  isAnimationActive={false}
                />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 2xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <Card>
          <CardHeader>
            <CardTitle>Recent Bookings</CardTitle>
            <CardDescription>
              Live from the shared Nextkeysauto workspace booking store
            </CardDescription>
            <CardAction>
              <Link
                href="/admin/bookings"
                className="text-[#1D5BFF] inline-flex items-center gap-1 text-xs font-semibold hover:underline"
              >
                View all
                <ArrowRight className="size-3.5" />
              </Link>
            </CardAction>
          </CardHeader>
          <CardContent className="px-0">
            <div className="overflow-x-auto">
              <table className="w-full min-w-max whitespace-nowrap text-sm">
                <thead>
                  <tr className="text-muted-foreground border-b text-left text-xs">
                    <th className="px-4 py-2 font-medium md:px-6">Booking</th>
                    <th className="px-3 py-2 font-medium">Customer</th>
                    <th className="px-3 py-2 font-medium">Vehicle</th>
                    <th className="px-3 py-2 font-medium">Total</th>
                    <th className="px-4 py-2 font-medium md:px-6">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentBookings.map((booking) => (
                    <tr key={booking.id} className="border-b last:border-0">
                      <td className="px-4 py-3 font-semibold md:px-6">
                        {booking.id}
                      </td>
                      <td className="px-3 py-3">
                        <div className="font-medium">{booking.customerName}</div>
                        <div className="text-muted-foreground text-xs">
                          {booking.pickupLocation}
                        </div>
                      </td>
                      <td className="px-3 py-3">{booking.vehicleName}</td>
                      <td className="px-3 py-3 font-semibold tabular-nums">
                        {formatCurrency(booking.totalAmount)}
                      </td>
                      <td className="px-4 py-3 md:px-6">
                        <StatusBadge status={booking.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Fleet Snapshot</CardTitle>
              <CardDescription>
                {vehicles.length} vehicles · {availableVehiclesCount} available ·{" "}
                {customers.length} customers · {staff.length} staff
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {vehicles.slice(0, 4).map((vehicle) => (
                <div key={vehicle.id} className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={vehicle.imageUrl}
                    alt={vehicle.name}
                    className="size-11 shrink-0 rounded-lg object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">
                      {vehicle.name}
                    </p>
                    <p className="text-muted-foreground truncate text-xs">
                      {vehicle.plate} · {formatCurrency(vehicle.weeklyPrice, false)}/wk
                    </p>
                  </div>
                  <StatusBadge status={vehicle.status} />
                </div>
              ))}
              <Link
                href="/admin/fleet"
                className="text-[#1D5BFF] inline-flex items-center gap-1 pt-1 text-xs font-semibold hover:underline"
              >
                Open Fleet / Vehicles
                <ArrowRight className="size-3.5" />
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Miami Operations</CardTitle>
              <CardDescription>Live dispatch &amp; GPS coverage</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2.5 text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground inline-flex items-center gap-2">
                  <MapPin className="text-[#1D5BFF] size-4" />
                  Connected vehicles
                </span>
                <span className="font-semibold">{vehicles.length} / {vehicles.length}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground inline-flex items-center gap-2">
                  <Car className="size-4 text-emerald-600" />
                  Ready in Miami
                </span>
                <span className="font-semibold">{availableVehiclesCount}</span>
              </div>
              <Link
                href="/admin/gps"
                className="text-[#1D5BFF] inline-flex items-center gap-1 pt-1 text-xs font-semibold hover:underline"
              >
                Open GPS Tracking
                <ArrowRight className="size-3.5" />
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
