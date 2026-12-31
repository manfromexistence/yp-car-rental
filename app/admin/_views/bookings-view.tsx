"use client";

import * as React from "react";
import Link from "next/link";
import {
  Download,
  Plus,
  Search,
} from "lucide-react";

import { Card, CardContent } from "@admin3/components/ui/card";
import { toast } from "@admin3/components/ui/toast";
import { useAppStore } from "@/store/useAppStore";
import { downloadCsv, formatCurrency } from "@/lib/utils";
import type { Booking, BookingStatus } from "@/lib/types";

import { PageHeader, StatusBadge } from "../_components/view-kit";

const STATUS_FILTERS: Array<"All" | BookingStatus> = [
  "All",
  "Confirmed",
  "Pending",
  "Active",
  "Completed",
  "Cancelled",
  "Pending Payment",
  "On Hold",
  "Failed",
  "Waiting Confirmation",
];

const ALL_STATUSES: BookingStatus[] = [
  "Pending",
  "Confirmed",
  "Active",
  "Completed",
  "Cancelled",
  "Pending Payment",
  "On Hold",
  "Failed",
  "Waiting Confirmation",
];

function nextAction(status: BookingStatus): {
  label: string;
  next: BookingStatus;
} | null {
  if (status === "Pending" || status === "Waiting Confirmation") return { label: "Confirm", next: "Confirmed" };
  if (status === "Confirmed") return { label: "Start", next: "Active" };
  if (status === "Active") return { label: "Complete", next: "Completed" };
  return null;
}

export function BookingsView() {
  const bookings = useAppStore((s) => s.bookings);
  const updateBookingStatus = useAppStore((s) => s.updateBookingStatus);
  const [query, setQuery] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<"All" | BookingStatus>("All");

  const counts = React.useMemo(() => {
    const base: Record<string, number> = { All: bookings.length };
    for (const status of ALL_STATUSES) {
      base[status] = bookings.filter((b) => b.status === status).length;
    }
    return base;
  }, [bookings]);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return bookings
      .filter((b) => statusFilter === "All" || b.status === statusFilter)
      .filter((b) => {
        if (!q) return true;
        return [
          b.id,
          b.customerName,
          b.customerEmail,
          b.vehicleName,
          b.pickupLocation,
          b.returnLocation,
          b.status,
          b.assignedStaff ?? "",
        ]
          .join(" ")
          .toLowerCase()
          .includes(q);
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [bookings, query, statusFilter]);

  const totalValue = React.useMemo(
    () =>
      bookings
        .filter((b) => b.status !== "Cancelled")
        .reduce((sum, b) => sum + b.totalAmount, 0),
    [bookings]
  );

  const handleStatusChange = (booking: Booking, status: BookingStatus) => {
    updateBookingStatus(booking.id, status);
    toast.add({
      title: `${booking.id} marked ${status}`,
      description: `${booking.customerName} · ${booking.vehicleName}`,
      type: "success",
    });
  };

  const handleExport = () => {
    downloadCsv(
      "yp-bookings.csv",
      [
        "Booking ID",
        "Customer",
        "Email",
        "Vehicle",
        "Pickup Location",
        "Pickup Date",
        "Return Date",
        "Days",
        "Total",
        "Payment",
        "Status",
        "Contract Signed",
        "Assigned Staff",
      ],
      filtered.map((b) => [
        b.id,
        b.customerName,
        b.customerEmail,
        b.vehicleName,
        b.pickupLocation,
        b.pickupDate,
        b.returnDate,
        b.days,
        b.totalAmount.toFixed(2),
        b.paymentMethod,
        b.status,
        b.contractSigned ? "Signed" : "Not signed",
        b.assignedStaff ?? "",
      ])
    );
    toast.add({
      title: "Bookings exported",
      description: `${filtered.length} rows written to yp-bookings.csv`,
      type: "success",
    });
  };

  return (
    <div className="@container/main flex flex-col gap-4 md:gap-6">
      <PageHeader
        title="Bookings"
        description="Search reservations and update booking status in real time — synced with the shared Nextkeysauto Zustand store."
      >
        <button
          type="button"
          onClick={handleExport}
          className="border-border bg-background hover:bg-muted inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors"
        >
          <Download className="size-3.5" />
          Export CSV
        </button>
        <Link
          href="/customer?autostart=1"
          className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#1D5BFF] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#1749d6]"
        >
          <Plus className="size-3.5" />
          New Booking
        </Link>
      </PageHeader>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="py-4">
          <CardContent className="px-4">
            <p className="text-muted-foreground text-xs font-medium">Workspace bookings</p>
            <p className="mt-1 text-2xl font-bold tracking-tight">{bookings.length}</p>
            <p className="text-muted-foreground mt-1 text-xs">Live rows in the shared store</p>
          </CardContent>
        </Card>
        <Card className="py-4">
          <CardContent className="px-4">
            <p className="text-muted-foreground text-xs font-medium">Confirmed / Pending</p>
            <p className="mt-1 text-2xl font-bold tracking-tight">
              {(counts.Confirmed ?? 0) + (counts.Pending ?? 0)}
            </p>
            <p className="text-muted-foreground mt-1 text-xs">Awaiting pickup or confirmation</p>
          </CardContent>
        </Card>
        <Card className="py-4">
          <CardContent className="px-4">
            <p className="text-muted-foreground text-xs font-medium">Active on road</p>
            <p className="mt-1 text-2xl font-bold tracking-tight">{counts.Active ?? 0}</p>
            <p className="text-muted-foreground mt-1 text-xs">Currently rented in Miami</p>
          </CardContent>
        </Card>
        <Card className="py-4">
          <CardContent className="px-4">
            <p className="text-muted-foreground text-xs font-medium">Live booking value</p>
            <p className="mt-1 text-2xl font-bold tracking-tight tabular-nums">
              {formatCurrency(totalValue, false)}
            </p>
            <p className="text-muted-foreground mt-1 text-xs">Excludes cancelled bookings</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="flex flex-col gap-4 px-4 md:px-6">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-sm">
              <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by ID, customer, vehicle, staff…"
                aria-label="Search bookings"
                className="border-input bg-background focus-visible:border-ring focus-visible:ring-ring/30 h-9 w-full rounded-lg border pr-3 pl-9 text-sm outline-none focus-visible:ring-3"
              />
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {STATUS_FILTERS.map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={
                    statusFilter === status
                      ? "inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#0B1F4B] px-3 text-xs font-semibold text-white"
                      : "border-border bg-background hover:bg-muted text-muted-foreground inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors"
                  }
                >
                  {status}
                  <span
                    className={
                      statusFilter === status
                        ? "rounded-full bg-white/15 px-1.5 py-0.5 text-[10px]"
                        : "bg-muted rounded-full px-1.5 py-0.5 text-[10px]"
                    }
                  >
                    {counts[status] ?? 0}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full min-w-max whitespace-nowrap text-sm">
              <thead className="bg-muted/50">
                <tr className="text-muted-foreground border-b text-left text-xs">
                  <th className="px-3 py-2.5 font-medium">Booking</th>
                  <th className="px-3 py-2.5 font-medium">Customer</th>
                  <th className="px-3 py-2.5 font-medium">Vehicle</th>
                  <th className="px-3 py-2.5 font-medium">Pickup → Return</th>
                  <th className="px-3 py-2.5 font-medium">Total</th>
                  <th className="px-3 py-2.5 font-medium">Status</th>
                  <th className="px-3 py-2.5 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-muted-foreground px-4 py-12 text-center">
                      No bookings match your search. New customer bookings from the Nextkeysauto
                      app appear here automatically.
                    </td>
                  </tr>
                ) : (
                  filtered.map((booking) => {
                    const action = nextAction(booking.status);
                    return (
                      <tr key={booking.id} className="border-b last:border-0">
                        <td className="px-3 py-3 align-top">
                          <div className="font-semibold whitespace-nowrap">{booking.id}</div>
                          <div className="text-muted-foreground text-xs capitalize">
                            {booking.paymentMethod.replace("_", " ")}
                          </div>
                        </td>
                        <td className="px-3 py-3 align-top">
                          <div className="font-medium">{booking.customerName}</div>
                          <div className="text-muted-foreground text-xs">
                            {booking.customerEmail}
                          </div>
                        </td>
                        <td className="px-3 py-3 align-top">
                          <div className="font-medium">{booking.vehicleName}</div>
                          <div className="text-muted-foreground text-xs">
                            {booking.assignedStaff
                              ? `Staff: ${booking.assignedStaff}`
                              : "Unassigned · Miami, FL"}
                          </div>
                        </td>
                        <td className="px-3 py-3 align-top whitespace-nowrap">
                          <div>{booking.pickupDate}</div>
                          <div className="text-muted-foreground text-xs">
                            → {booking.returnDate} · {booking.days}d
                          </div>
                        </td>
                        <td className="px-3 py-3 align-top font-semibold tabular-nums whitespace-nowrap">
                          {formatCurrency(booking.totalAmount)}
                        </td>
                        <td className="px-3 py-3 align-top">
                          <div className="flex flex-col items-start gap-1.5">
                            <StatusBadge status={booking.status} />
                            <span className="text-muted-foreground text-[11px] font-medium whitespace-nowrap">
                              Contract: {booking.contractSigned ? "Signed" : "Not signed"}
                            </span>
                          </div>
                        </td>
                        <td className="px-3 py-3 align-top">
                          <div className="flex flex-col items-end gap-1.5">
                            <div className="flex items-center gap-1.5">
                              {action && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleStatusChange(booking, action.next)
                                  }
                                  className="inline-flex h-7 items-center rounded-md bg-[#1D5BFF] px-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#1749d6]"
                                >
                                  {action.label}
                                </button>
                              )}
                              <select
                                aria-label={`Change status for ${booking.id}`}
                                value={booking.status}
                                onChange={(e) =>
                                  handleStatusChange(
                                    booking,
                                    e.target.value as BookingStatus
                                  )
                                }
                                className="border-input bg-background hover:bg-muted h-7 rounded-md border px-2 text-xs font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                              >
                                {ALL_STATUSES.map((status) => (
                                  <option key={status} value={status}>
                                    {status}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
          <p className="text-muted-foreground text-xs">
            Showing {filtered.length} of {bookings.length} live workspace bookings.
            Changes update the shared store instantly and persist with the Nextkeysauto app.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
