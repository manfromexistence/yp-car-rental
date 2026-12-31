"use client";

import * as React from "react";
import { CalendarClock, Plus, Tag, Trash2 } from "lucide-react";
import { useOps } from "@/store/operations";
import { useAppStore } from "@/store/useAppStore";
import { formatCurrency } from "@/lib/utils";
import { PageHeader, StatusBadge } from "@/app/admin/_components/view-kit";

export function Operations({ today }: { today: string }) {
  const rules = useOps((s) => s.rules);
  const coupons = useOps((s) => s.coupons);
  const addRule = useOps((s) => s.addRule);
  const removeRule = useOps((s) => s.removeRule);
  const addCoupon = useOps((s) => s.addCoupon);
  const removeCoupon = useOps((s) => s.removeCoupon);
  const vehicles = useAppStore((s) => s.vehicles);
  const updateVehicleStatus = useAppStore((s) => s.updateVehicleStatus);

  const [ruleName, setRuleName] = React.useState("");
  const [rulePercent, setRulePercent] = React.useState("10");
  const [couponCode, setCouponCode] = React.useState("");
  const [couponPercent, setCouponPercent] = React.useState("10");

  const handleAddRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ruleName.trim()) return;
    addRule({
      id: `rule-${Date.now()}`,
      name: ruleName.trim(),
      vehicleIds: [],
      startDate: today,
      endDate: "2027-12-31",
      kind: "percent",
      amount: Number(rulePercent) || 0,
    });
    setRuleName("");
  };

  const handleAddCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode.trim()) return;
    addCoupon({
      code: couponCode.trim().toUpperCase(),
      percent: Math.min(90, Math.max(1, Number(couponPercent) || 10)),
      expires: "2027-12-31",
      active: true,
    });
    setCouponCode("");
  };

  return (
    <div className="@container/main flex flex-col gap-6">
      <PageHeader
        title="Schedules & Pricing"
        description={`Seasonal pricing rules, promo coupons, and fleet readiness (${today}).`}
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-xl border bg-card p-5 space-y-4">
          <div className="flex items-center gap-2 font-semibold text-sm">
            <CalendarClock className="size-4 text-[#1D5BFF]" />
            Seasonal Rate Rules
          </div>
          <form onSubmit={handleAddRule} className="flex flex-wrap gap-2">
            <input
              type="text"
              placeholder="Rule name (e.g. Spring Break)"
              value={ruleName}
              onChange={(e) => setRuleName(e.target.value)}
              className="border-input bg-background h-9 flex-1 min-w-44 rounded-lg border px-3 text-sm"
            />
            <input
              type="number"
              value={rulePercent}
              onChange={(e) => setRulePercent(e.target.value)}
              aria-label="Percent change"
              className="border-input bg-background h-9 w-20 rounded-lg border px-2 text-sm"
            />
            <button
              type="submit"
              className="inline-flex h-9 items-center gap-1 rounded-lg bg-[#1D5BFF] px-3 text-xs font-semibold text-white hover:bg-[#1749d6]"
            >
              <Plus className="size-3.5" /> Add Rule
            </button>
          </form>
          <div className="space-y-2">
            {rules.map((r) => (
              <div
                key={r.id}
                className="flex items-center justify-between rounded-lg border p-3 text-sm"
              >
                <div>
                  <p className="font-medium">{r.name}</p>
                  <p className="text-muted-foreground text-xs">
                    {r.startDate} → {r.endDate} · {r.kind === "percent" ? `${r.amount >= 0 ? "+" : ""}${r.amount}%` : r.kind}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => removeRule(r.id)}
                  aria-label={`Remove ${r.name}`}
                  className="text-muted-foreground hover:text-destructive rounded-md p-1.5"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl border bg-card p-5 space-y-4">
          <div className="flex items-center gap-2 font-semibold text-sm">
            <Tag className="size-4 text-[#1D5BFF]" />
            Promotional Coupons
          </div>
          <form onSubmit={handleAddCoupon} className="flex flex-wrap gap-2">
            <input
              type="text"
              placeholder="Coupon code"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              className="border-input bg-background h-9 flex-1 min-w-40 rounded-lg border px-3 text-sm uppercase"
            />
            <input
              type="number"
              min={1}
              max={90}
              value={couponPercent}
              onChange={(e) => setCouponPercent(e.target.value)}
              aria-label="Discount percent"
              className="border-input bg-background h-9 w-20 rounded-lg border px-2 text-sm"
            />
            <button
              type="submit"
              className="inline-flex h-9 items-center gap-1 rounded-lg bg-[#0B1F4B] px-3 text-xs font-semibold text-white hover:bg-[#122D69]"
            >
              <Plus className="size-3.5" /> Add Coupon
            </button>
          </form>
          <div className="space-y-2">
            {coupons.map((c) => (
              <div
                key={c.code}
                className="flex items-center justify-between rounded-lg border p-3 text-sm"
              >
                <div>
                  <p className="font-mono font-semibold">{c.code}</p>
                  <p className="text-muted-foreground text-xs">
                    {c.percent}% off · Expires {c.expires}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => removeCoupon(c.code)}
                  aria-label={`Remove ${c.code}`}
                  className="text-muted-foreground hover:text-destructive rounded-md p-1.5"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="rounded-xl border bg-card p-5 space-y-4">
        <h2 className="text-sm font-semibold">Fleet Status Controls</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-max text-sm">
            <thead>
              <tr className="text-muted-foreground border-b text-left text-xs">
                <th className="py-2 pr-4 font-medium">Vehicle</th>
                <th className="py-2 pr-4 font-medium">Plate</th>
                <th className="py-2 pr-4 font-medium">Rates</th>
                <th className="py-2 pr-4 font-medium">Status</th>
                <th className="py-2 text-right font-medium">Update</th>
              </tr>
            </thead>
            <tbody>
              {vehicles.map((v) => (
                <tr key={v.id} className="border-b last:border-0">
                  <td className="py-2.5 pr-4 font-medium">{v.name}</td>
                  <td className="py-2.5 pr-4 font-mono text-xs">{v.plate}</td>
                  <td className="py-2.5 pr-4 text-xs tabular-nums">
                    {formatCurrency(v.pricePerDay, false)}/day · {formatCurrency(v.weeklyPrice, false)}/wk
                  </td>
                  <td className="py-2.5 pr-4">
                    <StatusBadge status={v.status} />
                  </td>
                  <td className="py-2.5 text-right">
                    <select
                      aria-label={`Status for ${v.name}`}
                      value={v.status}
                      onChange={(e) =>
                        updateVehicleStatus(
                          v.id,
                          e.target.value as "Available" | "Rented" | "Maintenance"
                        )
                      }
                      className="border-input bg-background h-8 rounded-md border px-2 text-xs"
                    >
                      <option value="Available">Available</option>
                      <option value="Rented">Rented</option>
                      <option value="Maintenance">Maintenance</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
