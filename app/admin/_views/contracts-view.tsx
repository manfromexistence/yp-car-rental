"use client";

import * as React from "react";
import {
  CheckCircle2,
  Clock,
  Eye,
  FileText,
  ShieldCheck,
  X,
} from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@admin3/components/ui/card";
import { toast } from "@admin3/components/ui/toast";
import { useAppStore } from "@/store/useAppStore";
import { formatCurrency } from "@/lib/utils";
import type { Booking } from "@/lib/types";

import { PageHeader, StatusBadge } from "../_components/view-kit";

const AGREEMENT_TERMS = [
  "Renter must hold a valid driver's license and be at least 21 years of age at pickup.",
  "Unlimited Florida mileage is included; tolls, traffic citations and fuel are the renter's responsibility.",
  "Vehicle must be returned by the agreed date and time at the selected YP Auto Rental Miami location.",
  "Free cancellation up to 24 hours before pickup; optional protection and add-ons are itemized upfront.",
];

function ContractDocument({
  booking,
  onClose,
  onSign,
}: {
  booking: Booking;
  onClose: () => void;
  onSign: () => void;
}) {
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Rental contract ${booking.id}`}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-background relative max-h-[88vh] w-full max-w-xl overflow-y-auto rounded-2xl border p-5 shadow-2xl md:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close contract"
          className="hover:bg-muted absolute top-4 right-4 rounded-lg p-1.5"
        >
          <X className="size-4" />
        </button>
        <div className="flex items-center gap-2 text-[#1D5BFF]">
          <FileText className="size-4" />
          <span className="text-xs font-bold tracking-wider uppercase">
            YP Auto Rental · Miami, FL
          </span>
        </div>
        <h2 className="mt-2 text-xl font-bold tracking-tight">
          Rental Agreement · {booking.id}
        </h2>
        <p className="text-muted-foreground mt-1 text-xs">
          Generated {new Date(booking.createdAt).toLocaleString("en-US")}
        </p>

        <div className="mt-5 grid gap-3 rounded-xl border p-4 text-sm sm:grid-cols-2">
          <div>
            <p className="text-muted-foreground text-[11px] font-semibold tracking-wide uppercase">
              Renter
            </p>
            <p className="font-semibold">{booking.customerName}</p>
            <p className="text-muted-foreground text-xs">{booking.customerEmail}</p>
          </div>
          <div>
            <p className="text-muted-foreground text-[11px] font-semibold tracking-wide uppercase">
              Vehicle
            </p>
            <p className="font-semibold">{booking.vehicleName}</p>
            <p className="text-muted-foreground text-xs">
              {booking.pickupLocation} → {booking.returnLocation}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground text-[11px] font-semibold tracking-wide uppercase">
              Rental period
            </p>
            <p className="font-semibold">
              {booking.pickupDate} → {booking.returnDate}
            </p>
            <p className="text-muted-foreground text-xs">
              {booking.days} days · pickup {booking.pickupTime}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground text-[11px] font-semibold tracking-wide uppercase">
              Total paid
            </p>
            <p className="font-semibold tabular-nums">
              {formatCurrency(booking.totalAmount)}
            </p>
            <p className="text-muted-foreground text-xs capitalize">
              {booking.paymentMethod.replace("_", " ")}
            </p>
          </div>
        </div>

        <ol className="text-muted-foreground mt-4 list-decimal space-y-2 pl-4 text-xs leading-relaxed">
          {AGREEMENT_TERMS.map((term) => (
            <li key={term}>{term}</li>
          ))}
        </ol>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t pt-4">
          {booking.contractSigned ? (
            <div className="flex items-center gap-2 text-sm font-semibold text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="size-4" />
              Signed by {booking.customerName}
            </div>
          ) : (
            <div className="text-muted-foreground flex items-center gap-2 text-sm">
              <Clock className="size-4" />
              Awaiting renter signature
            </div>
          )}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="border-border bg-background hover:bg-muted inline-flex h-8 items-center rounded-lg border px-3 text-xs font-semibold"
            >
              Close
            </button>
            {!booking.contractSigned && (
              <button
                type="button"
                onClick={onSign}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#1D5BFF] px-3 text-xs font-semibold text-white hover:bg-[#1749d6]"
              >
                <ShieldCheck className="size-3.5" />
                Sign on behalf of renter
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function ContractsView() {
  const bookings = useAppStore((s) => s.bookings);
  const signBookingContract = useAppStore((s) => s.signBookingContract);
  const [openId, setOpenId] = React.useState<string | null>(null);

  const openBooking = bookings.find((b) => b.id === openId) ?? null;
  const signedCount = bookings.filter((b) => b.contractSigned).length;
  const pendingCount = bookings.length - signedCount;
  const signedValue = bookings
    .filter((b) => b.contractSigned && b.status !== "Cancelled")
    .reduce((sum, b) => sum + b.totalAmount, 0);

  const handleSign = (booking: Booking) => {
    signBookingContract(
      booking.id,
      `data:image/svg+xml;utf8,${encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" width="220" height="48"><text x="8" y="32" font-family="cursive" font-size="22" fill="#0B1F4B">${booking.customerName}</text></svg>`
      )}`
    );
    toast.add({
      title: `Contract signed for ${booking.id}`,
      description: `${booking.customerName} · ${booking.vehicleName}`,
      type: "success",
    });
  };

  return (
    <div className="@container/main flex flex-col gap-4 md:gap-6">
      <PageHeader
        title="Contracts"
        description="Digital rental agreements signed on-device — track signatures and review contract terms."
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="py-4">
          <CardContent className="px-4">
            <p className="text-muted-foreground text-xs font-medium">Contracts</p>
            <p className="mt-1 text-2xl font-bold">{bookings.length}</p>
            <p className="text-muted-foreground mt-1 text-xs">Linked to bookings</p>
          </CardContent>
        </Card>
        <Card className="py-4">
          <CardContent className="px-4">
            <p className="text-muted-foreground text-xs font-medium">Signed</p>
            <p className="mt-1 text-2xl font-bold text-emerald-600 dark:text-emerald-400">
              {signedCount}
            </p>
            <p className="text-muted-foreground mt-1 text-xs">Ready for handover</p>
          </CardContent>
        </Card>
        <Card className="py-4">
          <CardContent className="px-4">
            <p className="text-muted-foreground text-xs font-medium">Awaiting signature</p>
            <p className="mt-1 text-2xl font-bold text-amber-600 dark:text-amber-400">
              {pendingCount}
            </p>
            <p className="text-muted-foreground mt-1 text-xs">Sent to renter app</p>
          </CardContent>
        </Card>
        <Card className="py-4">
          <CardContent className="px-4">
            <p className="text-muted-foreground text-xs font-medium">Signed value</p>
            <p className="mt-1 text-2xl font-bold tabular-nums">
              {formatCurrency(signedValue, false)}
            </p>
            <p className="text-muted-foreground mt-1 text-xs">Confirmed agreements</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Rental Agreements</CardTitle>
        </CardHeader>
        <CardContent className="px-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-max whitespace-nowrap text-sm">
              <thead className="bg-muted/50">
                <tr className="text-muted-foreground border-y text-left text-xs">
                  <th className="px-4 py-2.5 font-medium md:px-6">Contract</th>
                  <th className="px-3 py-2.5 font-medium">Customer</th>
                  <th className="px-3 py-2.5 font-medium">Vehicle</th>
                  <th className="px-3 py-2.5 font-medium">Period</th>
                  <th className="px-3 py-2.5 font-medium">Total</th>
                  <th className="px-3 py-2.5 font-medium">Signature</th>
                  <th className="px-4 py-2.5 text-right font-medium md:px-6">Actions</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((booking) => (
                  <tr key={booking.id} className="border-b last:border-0">
                    <td className="px-4 py-3 font-semibold whitespace-nowrap md:px-6">
                      {booking.id}
                    </td>
                    <td className="px-3 py-3">
                      <div className="font-medium">{booking.customerName}</div>
                      <div className="text-muted-foreground text-xs">
                        {booking.customerEmail}
                      </div>
                    </td>
                    <td className="px-3 py-3">{booking.vehicleName}</td>
                    <td className="px-3 py-3 text-xs whitespace-nowrap">
                      {booking.pickupDate} → {booking.returnDate}
                    </td>
                    <td className="px-3 py-3 font-semibold tabular-nums">
                      {formatCurrency(booking.totalAmount)}
                    </td>
                    <td className="px-3 py-3">
                      <StatusBadge
                        status={booking.contractSigned ? "Signed" : "Not signed"}
                      />
                    </td>
                    <td className="px-4 py-3 md:px-6">
                      <div className="flex justify-end gap-1.5">
                        {!booking.contractSigned && (
                          <button
                            type="button"
                            onClick={() => handleSign(booking)}
                            className="inline-flex h-7 items-center gap-1 rounded-md bg-[#1D5BFF] px-2.5 text-xs font-semibold whitespace-nowrap text-white hover:bg-[#1749d6]"
                          >
                            <ShieldCheck className="size-3" />
                            Mark signed
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setOpenId(booking.id)}
                          className="border-border bg-background hover:bg-muted inline-flex h-7 items-center gap-1 rounded-md border px-2.5 text-xs font-semibold"
                        >
                          <Eye className="size-3" />
                          View
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {openBooking && (
        <ContractDocument
          booking={openBooking}
          onClose={() => setOpenId(null)}
          onSign={() => {
            handleSign(openBooking);
            setOpenId(null);
          }}
        />
      )}
    </div>
  );
}
