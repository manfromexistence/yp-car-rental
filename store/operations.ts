"use client";

import { create } from "zustand";
import type { Coupon, RateRule } from "@/lib/operations";

interface OpsState {
  rules: RateRule[];
  coupons: Coupon[];
  addRule: (rule: RateRule) => void;
  removeRule: (id: string) => void;
  addCoupon: (coupon: Coupon) => void;
  removeCoupon: (code: string) => void;
}

export const useOps = create<OpsState>((set) => ({
  rules: [
    {
      id: "rule-winter",
      name: "Miami Peak Season",
      vehicleIds: [],
      startDate: "2026-12-15",
      endDate: "2027-01-15",
      kind: "percent",
      amount: 10,
    },
  ],
  coupons: [
    { code: "MIAMI10", percent: 10, expires: "2027-12-31", active: true },
    { code: "WEEKLY15", percent: 15, expires: "2027-06-30", active: true },
  ],
  addRule: (rule) => set((s) => ({ rules: [rule, ...s.rules] })),
  removeRule: (id) => set((s) => ({ rules: s.rules.filter((r) => r.id !== id) })),
  addCoupon: (coupon) => set((s) => ({ coupons: [coupon, ...s.coupons] })),
  removeCoupon: (code) =>
    set((s) => ({ coupons: s.coupons.filter((c) => c.code !== code) })),
}));
