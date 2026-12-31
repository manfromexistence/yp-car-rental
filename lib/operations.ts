import type { AddOnOption, Booking } from "./types";
import { roundCurrency } from "./rental-logic";

export interface RateRule {
  id: string;
  name: string;
  vehicleIds: string[];
  startDate: string;
  endDate: string;
  kind: "percent" | "fixed" | "block";
  amount: number;
  minDays?: number;
}

export interface Coupon {
  code: string;
  percent: number;
  expires: string;
  active?: boolean;
}

export function quote(params: {
  vehicle: string;
  from: string;
  days: number;
  weekly: number;
  daily: number;
  tax: number;
  coupon?: Coupon;
  rules?: RateRule[];
  extras?: string[];
  options?: AddOnOption[];
}): {
  days: number;
  unit: "daily" | "weekly";
  baseAmount: number;
  addOnsAmount: number;
  discount: number;
  taxAmount: number;
  totalAmount: number;
  error?: string;
} {
  const days = Math.max(1, Math.round(params.days));
  const unit: "daily" | "weekly" = days >= 7 ? "weekly" : "daily";
  let rateMultiplier = 1;
  let fixedDelta = 0;

  for (const rule of params.rules ?? []) {
    if (
      rule.vehicleIds.length > 0 &&
      !rule.vehicleIds.includes(params.vehicle)
    ) {
      continue;
    }
    if (params.from >= rule.startDate && params.from <= rule.endDate) {
      if (rule.kind === "block") {
        return {
          days,
          unit,
          baseAmount: 0,
          addOnsAmount: 0,
          discount: 0,
          taxAmount: 0,
          totalAmount: 0,
          error: `Blocked by rule: ${rule.name}`,
        };
      }
      if (rule.kind === "percent") {
        rateMultiplier = 1 + rule.amount / 100;
      } else if (rule.kind === "fixed") {
        fixedDelta = rule.amount;
      }
    }
  }

  const rawBase =
    unit === "weekly"
      ? (params.weekly / 7) * days
      : params.daily * days;
  const baseAmount = roundCurrency(
    Math.max(0, rawBase * rateMultiplier + fixedDelta)
  );

  const weeks = Math.max(1, Math.ceil(days / 7));
  const addOnsAmount = roundCurrency(
    (params.extras ?? []).reduce((sum, id) => {
      const opt = (params.options ?? []).find((o) => o.id === id);
      return sum + (opt ? opt.pricePerWeek * weeks : 0);
    }, 0)
  );

  const subtotal = baseAmount + addOnsAmount;
  const discount = params.coupon
    ? roundCurrency(subtotal * (params.coupon.percent / 100))
    : 0;
  const taxable = Math.max(0, subtotal - discount);
  const taxAmount = roundCurrency(taxable * params.tax);
  const totalAmount = roundCurrency(taxable + taxAmount);

  return {
    days,
    unit,
    baseAmount,
    addOnsAmount,
    discount,
    taxAmount,
    totalAmount,
  };
}

export function balance(booking: Booking): {
  paid: number;
  refunded: number;
  due: number;
  held: number;
  status: "Paid" | "Partial" | "Unpaid" | "Unverified" | "Void";
} {
  if (booking.status === "Cancelled" || booking.status === "Failed") {
    return { paid: 0, refunded: 0, due: 0, held: 0, status: "Void" };
  }
  const records = booking.payments ?? [];
  const verifiedPaid = records
    .filter((p) => p.kind === "payment" && p.status === "verified")
    .reduce((sum, p) => sum + p.amount, 0);
  const pendingPaid = records
    .filter((p) => p.kind === "payment" && p.status === "pending")
    .reduce((sum, p) => sum + p.amount, 0);
  const refunded = records
    .filter((p) => p.kind === "refund" && p.status !== "void")
    .reduce((sum, p) => sum + p.amount, 0);
  const deposits = records
    .filter((p) => p.kind === "deposit" && p.status === "verified")
    .reduce((sum, p) => sum + p.amount, 0);
  const releases = records
    .filter((p) => p.kind === "release" && p.status !== "void")
    .reduce((sum, p) => sum + p.amount, 0);

  const netPaid = roundCurrency(Math.max(0, verifiedPaid - refunded));
  const due = roundCurrency(Math.max(0, booking.totalAmount - netPaid));
  const held = roundCurrency(Math.max(0, deposits - releases));

  let status: "Paid" | "Partial" | "Unpaid" | "Unverified" | "Void" = "Unpaid";
  if (due <= 0.01) status = "Paid";
  else if (pendingPaid > 0 && netPaid === 0) status = "Unverified";
  else if (netPaid > 0) status = "Partial";

  return { paid: netPaid, refunded: roundCurrency(refunded), due, held, status };
}
