"use client";

import * as React from "react";
import { useAppStore } from "@/store/useAppStore";
import { balance } from "@/lib/operations";
import { formatCurrency } from "@/lib/utils";

export const controls =
  "rounded-xl border bg-card p-4 text-sm text-card-foreground shadow-xs";

export function Finance() {
  const bookings = useAppStore((s) => s.bookings);

  const summary = React.useMemo(() => {
    let paid = 0;
    let due = 0;
    let held = 0;
    for (const b of bookings) {
      const bal = balance(b);
      paid += bal.paid;
      due += bal.due;
      held += bal.held;
    }
    return { paid, due, held };
  }, [bookings]);

  return (
    <div className="mt-3 grid gap-3 sm:grid-cols-3">
      <div className="rounded-lg border bg-muted/40 p-3">
        <p className="text-muted-foreground text-xs">Verified receipts</p>
        <p className="mt-1 text-lg font-bold tabular-nums">
          {formatCurrency(summary.paid)}
        </p>
      </div>
      <div className="rounded-lg border bg-muted/40 p-3">
        <p className="text-muted-foreground text-xs">Outstanding balance</p>
        <p className="mt-1 text-lg font-bold tabular-nums">
          {formatCurrency(summary.due)}
        </p>
      </div>
      <div className="rounded-lg border bg-muted/40 p-3">
        <p className="text-muted-foreground text-xs">Deposits held</p>
        <p className="mt-1 text-lg font-bold tabular-nums">
          {formatCurrency(summary.held)}
        </p>
      </div>
    </div>
  );
}

export function Zoho() {
  return (
    <div className="mt-3 rounded-lg border border-dashed bg-muted/30 p-3 text-xs text-muted-foreground">
      Zoho Invoice / Books integration is disconnected (no Zoho OAuth credentials
      configured in this environment).
    </div>
  );
}
