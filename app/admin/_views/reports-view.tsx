"use client";

import * as React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from "recharts";
import { Download, TrendingUp } from "lucide-react";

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
import { toast } from "@admin3/components/ui/toast";
import { useAppStore } from "@/store/useAppStore";
import { buildAdminTimeSeries, computeAdminKpis } from "@/lib/rental-logic";
import { downloadCsv, formatCurrency } from "@/lib/utils";

import { KpiCard, PageHeader, StatusBadge } from "../_components/view-kit";

const rateConfig = {
  weeklyPrice: { label: "Weekly rate", color: "#1d5bff" },
} satisfies ChartConfig;

const STATUS_COLORS: Record<string, string> = {
  Available: "#10b981",
  Rented: "#1d5bff",
  Maintenance: "#f59e0b",
};

export function ReportsView() {
  const bookings = useAppStore((s) => s.bookings);
  const vehicles = useAppStore((s) => s.vehicles);

  const kpis = React.useMemo(
    () => computeAdminKpis(bookings, vehicles),
    [bookings, vehicles]
  );

  const rateData = React.useMemo(
    () =>
      [...vehicles]
        .sort((a, b) => b.weeklyPrice - a.weeklyPrice)
        .map((v) => ({
          name: v.name.replace("Mercedes-Benz ", "Mercedes "),
          weeklyPrice: v.weeklyPrice,
          category: v.category,
        })),
    [vehicles]
  );

  const fleetStatusData = React.useMemo(() => {
    const order = ["Available", "Rented", "Maintenance"] as const;
    return order
      .map((status) => ({
        name: status,
        value: vehicles.filter((v) => v.status === status).length,
      }))
      .filter((entry) => entry.value > 0);
  }, [vehicles]);

  const trendData = React.useMemo(
    () => buildAdminTimeSeries(bookings, "90D"),
    [bookings]
  );

  const avgWeeklyRate = vehicles.length
    ? vehicles.reduce((sum, v) => sum + v.weeklyPrice, 0) / vehicles.length
    : 0;

  const handleExport = () => {
    downloadCsv(
      "nextkeysauto-fleet-report.csv",
      ["Vehicle", "Category", "Year", "Plate", "Weekly Rate", "Rating", "Reviews", "Mileage", "Status"],
      vehicles.map((v) => [
        v.name,
        v.category,
        v.year,
        v.plate,
        v.weeklyPrice.toFixed(2),
        v.rating,
        v.reviews,
        v.mileage,
        v.status,
      ])
    );
    toast.add({
      title: "Fleet report exported",
      description: `${vehicles.length} vehicles written to nextkeysauto-fleet-report.csv`,
      type: "success",
    });
  };

  return (
    <div className="@container/main flex flex-col gap-4 md:gap-6">
      <PageHeader
        title="Reports"
        description="Nextkeysauto performance analytics — revenue, fleet mix and rate benchmarking."
      >
        <button
          type="button"
          onClick={handleExport}
          className="border-border bg-background hover:bg-muted inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors"
        >
          <Download className="size-3.5" />
          Export Report CSV
        </button>
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Revenue"
          value={formatCurrency(kpis.totalRevenue, false)}
          hint={`${kpis.revenueGrowthPercent}% growth vs prior period`}
          icon={TrendingUp}
          accent="blue"
        />
        <KpiCard
          label="Bookings"
          value={kpis.totalBookings.toLocaleString("en-US")}
          hint={`${kpis.bookingGrowthPercent}% booking growth`}
          icon={TrendingUp}
          accent="amber"
        />
        <KpiCard
          label="Avg Weekly Rate"
          value={formatCurrency(avgWeeklyRate, false)}
          hint="Across all 7 vehicles in the Miami fleet"
          icon={TrendingUp}
          accent="navy"
        />
        <KpiCard
          label="Fleet Utilization"
          value={`${Math.round((kpis.activeRentals / Math.max(1, kpis.availableVehicles + kpis.activeRentals)) * 100)}%`}
          hint={`${kpis.activeRentals} active · ${kpis.availableVehicles} available`}
          icon={TrendingUp}
          accent="green"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.45fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Weekly Rate by Vehicle</CardTitle>
            <CardDescription>
              USD per week · Miami fleet pricing benchmark
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={rateConfig} className="aspect-auto h-72 w-full">
              <BarChart
                data={rateData}
                layout="vertical"
                margin={{ left: 10, right: 18, top: 4, bottom: 4 }}
              >
                <CartesianGrid horizontal={false} strokeOpacity={0.5} />
                <XAxis
                  type="number"
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v: number) => `$${v}`}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  tickLine={false}
                  axisLine={false}
                  width={140}
                  tick={{ fontSize: 11 }}
                />
                <ChartTooltip
                  cursor={false}
                  content={
                    <ChartTooltipContent
                      formatter={(value) => (
                        <span className="font-semibold">
                          {formatCurrency(Number(value))} / week
                        </span>
                      )}
                    />
                  }
                />
                <Bar
                  dataKey="weeklyPrice"
                  fill="var(--color-weeklyPrice)"
                  radius={[0, 8, 8, 0]}
                  maxBarSize={24}
                  isAnimationActive={false}
                />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Fleet Status Mix</CardTitle>
            <CardDescription>Current status of vehicles in the workspace</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={{}} className="mx-auto aspect-square max-h-52 w-full">
              <PieChart>
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent nameKey="name" hideLabel />}
                />
                <Pie
                  data={fleetStatusData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={52}
                  outerRadius={82}
                  paddingAngle={3}
                  isAnimationActive={false}
                >
                  {fleetStatusData.map((entry) => (
                    <Cell
                      key={entry.name}
                      fill={STATUS_COLORS[entry.name] ?? "#64748b"}
                    />
                  ))}
                </Pie>
              </PieChart>
            </ChartContainer>
            <div className="mt-3 flex flex-wrap justify-center gap-3">
              {fleetStatusData.map((entry) => (
                <span
                  key={entry.name}
                  className="text-muted-foreground inline-flex items-center gap-1.5 text-xs font-medium"
                >
                  <span
                    className="size-2.5 rounded-full"
                    style={{ background: STATUS_COLORS[entry.name] }}
                  />
                  {entry.name} ({entry.value})
                </span>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Fleet Performance Detail</CardTitle>
          <CardDescription>
            Vehicle-level rates, ratings and availability
          </CardDescription>
          <CardAction>
            <span className="text-muted-foreground inline-flex items-center gap-1.5 text-xs font-medium">
              <TrendingUp className="size-3.5" />
              90-day trend
            </span>
          </CardAction>
        </CardHeader>
        <CardContent className="px-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-max whitespace-nowrap text-sm">
              <thead className="bg-muted/50">
                <tr className="text-muted-foreground border-y text-left text-xs">
                  <th className="px-4 py-2.5 font-medium md:px-6">Vehicle</th>
                  <th className="px-3 py-2.5 font-medium">Category</th>
                  <th className="px-3 py-2.5 font-medium">Weekly rate</th>
                  <th className="px-3 py-2.5 font-medium">Rating</th>
                  <th className="px-3 py-2.5 font-medium">Reviews</th>
                  <th className="px-3 py-2.5 font-medium">Mileage</th>
                  <th className="px-4 py-2.5 font-medium md:px-6">Status</th>
                </tr>
              </thead>
              <tbody>
                {rateData.map((row, index) => {
                  const vehicle = [...vehicles].sort(
                    (a, b) => b.weeklyPrice - a.weeklyPrice
                  )[index];
                  return (
                    <tr key={row.name} className="border-b last:border-0">
                      <td className="px-4 py-3 font-medium md:px-6">
                        {vehicle.name}
                      </td>
                      <td className="px-3 py-3 text-xs">{row.category}</td>
                      <td className="px-3 py-3 font-semibold tabular-nums">
                        {formatCurrency(row.weeklyPrice)}
                      </td>
                      <td className="px-3 py-3">★ {vehicle.rating.toFixed(1)}</td>
                      <td className="px-3 py-3 tabular-nums">{vehicle.reviews}</td>
                      <td className="px-3 py-3 text-xs tabular-nums">
                        {vehicle.mileage.toLocaleString("en-US")} mi
                      </td>
                      <td className="px-4 py-3 md:px-6">
                        <StatusBadge status={vehicle.status} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="text-muted-foreground px-4 pt-3 text-xs md:px-6">
            90-day revenue trend covers {trendData.length} reporting periods · latest period{" "}
            {formatCurrency(trendData[trendData.length - 1]?.revenue ?? 0, false)}.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
