"use client";

import * as React from "react";
import Link from "next/link";
import { Download, Eye, FileText, ReceiptText, Search, X } from "lucide-react";

import { Card, CardContent } from "@admin3/components/ui/card";
import { useAppStore } from "@/store/useAppStore";
import { downloadCsv, formatCurrency } from "@/lib/utils";
import type { Booking } from "@/lib/types";

import { PageHeader, StatusBadge } from "../_components/view-kit";

import { balance } from "@/lib/operations";
import { Finance, Zoho, controls } from "@/components/staff/Finance";
type InvoiceStatus = ReturnType<typeof balance>["status"];

function invoiceNumber(booking: Booking): string {
  return `INV-2026-${booking.id.replace(/[^0-9]/g, "") || "0000"}`;
}

function invoiceStatus(booking: Booking): InvoiceStatus {
  return balance(booking).status;
}

function InvoiceModal({ booking, onClose }: { booking: Booking; onClose: () => void }) {
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const status = invoiceStatus(booking);
  const subtotal = booking.baseAmount + booking.addOnsAmount - (booking.discount ?? 0);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Invoice ${invoiceNumber(booking)}`}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-background relative max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-2xl border p-5 shadow-2xl md:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close invoice"
          className="hover:bg-muted absolute top-4 right-4 rounded-lg p-1.5"
        >
          <X className="size-4" />
        </button>
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-[#1D5BFF]">
              <ReceiptText className="size-4" />
              <span className="text-xs font-bold tracking-wider uppercase">Nextkeysauto · Miami, FL</span>
            </div>
            <h2 className="mt-2 text-xl font-bold tracking-tight">{invoiceNumber(booking)}</h2>
            <p className="text-muted-foreground mt-1 text-xs">
              Issued {new Date(booking.createdAt).toLocaleDateString("en-US")} · Booking {booking.id}
            </p>
          </div>
          <StatusBadge
            status={status}
            className={
              status === "Paid"
                ? "border-emerald-200 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-400/10 dark:text-emerald-300"
                : status === "Void"
                  ? "border-red-200 bg-red-500/10 text-red-700 dark:border-red-400/25 dark:bg-red-400/10 dark:text-red-300"
                  : undefined
            }
          />
        </div>

        <div className="mt-5 grid gap-3 rounded-xl border p-4 text-sm sm:grid-cols-2">
          <div>
            <p className="text-muted-foreground text-[11px] font-semibold tracking-wide uppercase">
              Billed to
            </p>
            <p className="font-semibold">{booking.customerName}</p>
            <p className="text-muted-foreground text-xs">{booking.customerEmail}</p>
          </div>
          <div>
            <p className="text-muted-foreground text-[11px] font-semibold tracking-wide uppercase">
              Rental
            </p>
            <p className="font-semibold">{booking.vehicleName}</p>
            <p className="text-muted-foreground text-xs">
              {booking.pickupDate} → {booking.returnDate} · {booking.days} days
            </p>
          </div>
        </div>

        <div className="mt-4 overflow-hidden rounded-xl border text-sm">
          <div className="grid grid-cols-[1fr_auto] gap-2 border-b px-4 py-2.5">
            <span>
              Base rental ({booking.days} days · {booking.vehicleName})
            </span>
            <span className="font-medium tabular-nums">{formatCurrency(booking.baseAmount)}</span>
          </div>
          <div className="grid grid-cols-[1fr_auto] gap-2 border-b px-4 py-2.5">
            <span>Add-ons{booking.addOnIds.length ? ` (${booking.addOnIds.join(", ")})` : ""}</span>
            <span className="font-medium tabular-nums">{formatCurrency(booking.addOnsAmount)}</span>
          </div>
          <div className="grid grid-cols-[1fr_auto] gap-2 border-b px-4 py-2.5">
            <span>Florida sales tax</span>
            <span className="font-medium tabular-nums">{formatCurrency(booking.taxAmount)}</span>
          </div>
          <div className="bg-muted/40 grid grid-cols-[1fr_auto] gap-2 px-4 py-3 text-base font-bold">
            <span>Invoice total</span>
            <span className="tabular-nums">{formatCurrency(booking.totalAmount)}</span>
          </div>
        </div>
        <p className="text-muted-foreground mt-3 text-xs">
          Paid {formatCurrency(balance(booking).paid)} · Balance {formatCurrency(balance(booking).due)} ·
          Discount {formatCurrency(booking.discount ?? 0)} · Subtotal {formatCurrency(subtotal)} · Payment
          method <span className="capitalize">{booking.paymentMethod.replace("_", " ")}</span>
        </p>
      </div>
    </div>
  );
}

export function InvoicesView() {
  const bookings = useAppStore((s) => s.bookings);
  const [query, setQuery] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<"All" | InvoiceStatus>("All");
  const [openId, setOpenId] = React.useState<string | null>(null);

  const rows = React.useMemo(
    () =>
      bookings
        .map((booking) => ({
          booking,
          number: invoiceNumber(booking),
          status: invoiceStatus(booking),
        }))
        .sort((a, b) => b.booking.createdAt.localeCompare(a.booking.createdAt)),
    [bookings],
  );

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows
      .filter((row) => statusFilter === "All" || row.status === statusFilter)
      .filter((row) => {
        if (!q) return true;
        return [
          row.number,
          row.booking.id,
          row.booking.customerName,
          row.booking.customerEmail,
          row.booking.vehicleName,
        ]
          .join(" ")
          .toLowerCase()
          .includes(q);
      });
  }, [rows, query, statusFilter]);

  const totals = React.useMemo(() => {
    const sum = (predicate: (status: InvoiceStatus) => boolean) =>
      rows.filter((row) => predicate(row.status)).reduce((acc, row) => acc + row.booking.totalAmount, 0);
    return {
      invoiced: sum((s) => s !== "Void"),
      paid: rows.reduce((n, r) => n + balance(r.booking).paid, 0),
      pending: rows.reduce((n, r) => n + Math.max(0, balance(r.booking).due), 0),
      count: rows.length,
    };
  }, [rows]);

  const openRow = rows.find((row) => row.booking.id === openId) ?? null;

  const handleExport = () => {
    downloadCsv(
      "nextkeysauto-invoices.csv",
      [
        "Invoice",
        "Booking",
        "Issued",
        "Customer",
        "Email",
        "Vehicle",
        "Subtotal",
        "Tax",
        "Total",
        "Status",
        "Paid",
        "Balance",
        "Deposit held",
      ],
      filtered.map((row) => [
        row.number,
        row.booking.id,
        row.booking.createdAt.slice(0, 10),
        row.booking.customerName,
        row.booking.customerEmail,
        row.booking.vehicleName,
        (row.booking.baseAmount + row.booking.addOnsAmount - (row.booking.discount ?? 0)).toFixed(2),
        row.booking.taxAmount.toFixed(2),
        row.booking.totalAmount.toFixed(2),
        row.status,
        balance(row.booking).paid,
        balance(row.booking).due,
        balance(row.booking).held,
      ]),
    );
  };

  return (
    <div className="@container/main flex flex-col gap-4 md:gap-6">
      <PageHeader
        title="Invoices"
        description="Finance & orders — receipts generated from confirmed Nextkeysauto bookings, with taxes and add-ons itemized."
      >
        <button
          type="button"
          onClick={handleExport}
          className="border-border bg-background hover:bg-muted inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors"
        >
          <Download className="size-3.5" />
          Export Invoices
        </button>
        <Link
          href="/admin/bookings"
          className="bg-background hover:bg-muted inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors"
        >
          <FileText className="size-3.5" />
          View Bookings
        </Link>
      </PageHeader>
      <details className={controls}>
        <summary className="cursor-pointer font-semibold">Payment reconciliation</summary>
        <Finance />
      </details>
      <details className={controls}>
        <summary className="cursor-pointer font-semibold">Zoho invoices</summary>
        <Zoho />
      </details>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="py-4">
          <CardContent className="px-4">
            <p className="text-muted-foreground text-xs font-medium">Invoices</p>
            <p className="mt-1 text-2xl font-bold">{totals.count}</p>
            <p className="text-muted-foreground mt-1 text-xs">Generated from bookings</p>
          </CardContent>
        </Card>
        <Card className="py-4">
          <CardContent className="px-4">
            <p className="text-muted-foreground text-xs font-medium">Invoiced total</p>
            <p className="mt-1 text-2xl font-bold tabular-nums">{formatCurrency(totals.invoiced, false)}</p>
            <p className="text-muted-foreground mt-1 text-xs">Excludes void invoices</p>
          </CardContent>
        </Card>
        <Card className="py-4">
          <CardContent className="px-4">
            <p className="text-muted-foreground text-xs font-medium">Paid</p>
            <p className="mt-1 text-2xl font-bold text-emerald-600 tabular-nums dark:text-emerald-400">
              {formatCurrency(totals.paid, false)}
            </p>
            <p className="text-muted-foreground mt-1 text-xs">Net receipts</p>
          </CardContent>
        </Card>
        <Card className="py-4">
          <CardContent className="px-4">
            <p className="text-muted-foreground text-xs font-medium">Pending</p>
            <p className="mt-1 text-2xl font-bold text-amber-600 tabular-nums dark:text-amber-400">
              {formatCurrency(totals.pending, false)}
            </p>
            <p className="text-muted-foreground mt-1 text-xs">Outstanding balances</p>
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
                placeholder="Search invoice, customer or vehicle…"
                aria-label="Search invoices"
                className="border-input bg-background focus-visible:border-ring focus-visible:ring-ring/30 h-9 w-full rounded-lg border pr-3 pl-9 text-sm outline-none focus-visible:ring-3"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(["All", "Paid", "Partial", "Unpaid", "Unverified", "Void"] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={
                    statusFilter === status
                      ? "inline-flex h-8 items-center rounded-lg bg-[#0B1F4B] px-3.5 text-xs font-semibold text-white"
                      : "border-border bg-background hover:bg-muted text-muted-foreground inline-flex h-8 items-center rounded-lg border px-3.5 text-xs font-semibold transition-colors"
                  }
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full min-w-max whitespace-nowrap text-sm">
              <thead className="bg-muted/50">
                <tr className="text-muted-foreground border-b text-left text-xs">
                  <th className="px-3 py-2.5 font-medium">Invoice</th>
                  <th className="px-3 py-2.5 font-medium">Customer</th>
                  <th className="px-3 py-2.5 font-medium">Vehicle</th>
                  <th className="px-3 py-2.5 font-medium">Issued</th>
                  <th className="px-3 py-2.5 font-medium">Subtotal</th>
                  <th className="px-3 py-2.5 font-medium">Tax</th>
                  <th className="px-3 py-2.5 font-medium">Total</th>
                  <th className="px-3 py-2.5 font-medium">Status</th>
                  <th className="px-3 py-2.5 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="text-muted-foreground px-4 py-12 text-center">
                      No invoices match your search.
                    </td>
                  </tr>
                ) : (
                  filtered.map((row) => (
                    <tr key={row.booking.id} className="border-b last:border-0">
                      <td className="px-3 py-3 font-semibold whitespace-nowrap">
                        {row.number}
                        <div className="text-muted-foreground text-xs font-normal">{row.booking.id}</div>
                      </td>
                      <td className="px-3 py-3">
                        <div className="font-medium">{row.booking.customerName}</div>
                        <div className="text-muted-foreground text-xs">{row.booking.customerEmail}</div>
                      </td>
                      <td className="px-3 py-3">{row.booking.vehicleName}</td>
                      <td className="px-3 py-3 text-xs whitespace-nowrap">
                        {new Date(row.booking.createdAt).toLocaleDateString("en-US")}
                      </td>
                      <td className="px-3 py-3 tabular-nums">
                        {formatCurrency(
                          row.booking.baseAmount + row.booking.addOnsAmount - (row.booking.discount ?? 0),
                        )}
                      </td>
                      <td className="px-3 py-3 tabular-nums">{formatCurrency(row.booking.taxAmount)}</td>
                      <td className="px-3 py-3 font-semibold tabular-nums">
                        {formatCurrency(row.booking.totalAmount)}
                      </td>
                      <td className="px-3 py-3">
                        <StatusBadge
                          status={row.status}
                          className={
                            row.status === "Paid"
                              ? "border-emerald-200 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-400/10 dark:text-emerald-300"
                              : row.status === "Void"
                                ? "border-red-200 bg-red-500/10 text-red-700 dark:border-red-400/25 dark:bg-red-400/10 dark:text-red-300"
                                : undefined
                          }
                        />
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() => setOpenId(row.booking.id)}
                            className="border-border bg-background hover:bg-muted inline-flex h-7 items-center gap-1 rounded-md border px-2.5 text-xs font-semibold whitespace-nowrap"
                          >
                            <Eye className="size-3" />
                            View invoice
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <p className="text-muted-foreground text-xs">
            Showing {filtered.length} of {rows.length} invoices generated from live workspace bookings.
          </p>
        </CardContent>
      </Card>

      {openRow && <InvoiceModal booking={openRow.booking} onClose={() => setOpenId(null)} />}
    </div>
  );
}
