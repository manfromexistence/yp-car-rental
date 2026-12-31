"use client";

import * as React from "react";
import { BadgeCheck, Mail, Phone, Search, UserCheck, Users, Wallet } from "lucide-react";

import { Card, CardContent } from "@admin3/components/ui/card";
import { useAppStore } from "@/store/useAppStore";
import { formatCurrency } from "@/lib/utils";

import { PageHeader, StatusBadge } from "../_components/view-kit";

export function CustomersView() {
  const customers = useAppStore((s) => s.customers);
  const [query, setQuery] = React.useState("");

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter((c) =>
      [c.name, c.email, c.phone, c.status].join(" ").toLowerCase().includes(q)
    );
  }, [customers, query]);

  const lifetimeSpend = customers.reduce((sum, c) => sum + c.lifetimeSpend, 0);
  const verifiedCount = customers.filter((c) => c.verified).length;
  const totalRentals = customers.reduce((sum, c) => sum + c.totalRentals, 0);

  return (
    <div className="@container/main flex flex-col gap-4 md:gap-6">
      <PageHeader
        title="Customers"
        description="Miami renters in the Nextkeysauto workspace — verification status, rental history and lifetime value."
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="py-4">
          <CardContent className="flex items-center gap-3 px-4">
            <span className="flex size-9 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400">
              <Users className="size-4.5" />
            </span>
            <div>
              <p className="text-muted-foreground text-xs font-medium">Customers</p>
              <p className="text-xl font-bold">{customers.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="py-4">
          <CardContent className="flex items-center gap-3 px-4">
            <span className="flex size-9 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <BadgeCheck className="size-4.5" />
            </span>
            <div>
              <p className="text-muted-foreground text-xs font-medium">Verified</p>
              <p className="text-xl font-bold">{verifiedCount}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="py-4">
          <CardContent className="flex items-center gap-3 px-4">
            <span className="flex size-9 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <Wallet className="size-4.5" />
            </span>
            <div>
              <p className="text-muted-foreground text-xs font-medium">Lifetime spend</p>
              <p className="text-xl font-bold tabular-nums">
                {formatCurrency(lifetimeSpend, false)}
              </p>
            </div>
          </CardContent>
        </Card>
        <Card className="py-4">
          <CardContent className="flex items-center gap-3 px-4">
            <span className="flex size-9 items-center justify-center rounded-lg bg-slate-500/10 text-slate-700 dark:text-slate-200">
              <UserCheck className="size-4.5" />
            </span>
            <div>
              <p className="text-muted-foreground text-xs font-medium">Total rentals</p>
              <p className="text-xl font-bold">{totalRentals}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="flex flex-col gap-4 px-4 md:px-6">
          <div className="relative w-full lg:max-w-sm">
            <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, email or phone…"
              aria-label="Search customers"
              className="border-input bg-background focus-visible:border-ring focus-visible:ring-ring/30 h-9 w-full rounded-lg border pr-3 pl-9 text-sm outline-none focus-visible:ring-3"
            />
          </div>

          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full min-w-max whitespace-nowrap text-sm">
              <thead className="bg-muted/50">
                <tr className="text-muted-foreground border-b text-left text-xs">
                  <th className="px-3 py-2.5 font-medium">Customer</th>
                  <th className="px-3 py-2.5 font-medium">Contact</th>
                  <th className="px-3 py-2.5 font-medium">Rentals</th>
                  <th className="px-3 py-2.5 font-medium">Lifetime spend</th>
                  <th className="px-3 py-2.5 font-medium">Verified</th>
                  <th className="px-3 py-2.5 font-medium">Joined</th>
                  <th className="px-3 py-2.5 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-muted-foreground px-4 py-12 text-center">
                      No customers match your search.
                    </td>
                  </tr>
                ) : (
                  filtered.map((customer) => (
                    <tr key={customer.id} className="border-b last:border-0">
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-2.5">
                          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#0B1F4B] text-[11px] font-bold text-white">
                            {customer.name
                              .split(" ")
                              .slice(0, 2)
                              .map((p) => p[0])
                              .join("")}
                          </span>
                          <span className="font-medium">{customer.name}</span>
                        </div>
                      </td>
                      <td className="px-3 py-3 text-xs">
                        <div className="flex items-center gap-1.5">
                          <Mail className="text-muted-foreground size-3" />
                          {customer.email}
                        </div>
                        <div className="text-muted-foreground mt-1 flex items-center gap-1.5">
                          <Phone className="size-3" />
                          {customer.phone}
                        </div>
                      </td>
                      <td className="px-3 py-3 font-medium tabular-nums">
                        {customer.totalRentals}
                      </td>
                      <td className="px-3 py-3 font-semibold tabular-nums">
                        {formatCurrency(customer.lifetimeSpend)}
                      </td>
                      <td className="px-3 py-3">
                        {customer.verified ? (
                          <StatusBadge status="Verified" className="border-emerald-200 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-400/10 dark:text-emerald-300" />
                        ) : (
                          <StatusBadge status="Pending" />
                        )}
                      </td>
                      <td className="px-3 py-3 text-xs whitespace-nowrap">
                        {customer.joinedDate}
                      </td>
                      <td className="px-3 py-3">
                        <StatusBadge status={customer.status} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <p className="text-muted-foreground text-xs">
            Showing {filtered.length} of {customers.length} customers.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
