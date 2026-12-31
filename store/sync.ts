"use client";

import { SEED_ADD_ONS } from "@/lib/mock-data";
import { quote } from "@/lib/operations";
import { useAppStore } from "./useAppStore";
import { useOps } from "./operations";

interface PosItemInput {
  vehicleId: string;
  extras: string[];
  paymentMethod: string;
  payNow: number;
  expected: number;
  agreedToTerms: boolean;
  customerId: string;
  assignedStaff?: string;
  search: {
    mode: string;
    unit: string;
    coupon?: string;
    pickupLocation: string;
    returnLocation: string;
    pickupDate: string;
    returnDate: string;
    pickupTime: string;
    returnTime: string;
  };
}

export async function queueAction(
  action: string,
  payload: Record<string, unknown>
): Promise<{ result: { ids: string[] } } | null> {
  if (action === "booking.pos" && Array.isArray(payload.items)) {
    const items = payload.items as PosItemInput[];
    const app = useAppStore.getState();
    const ops = useOps.getState();
    const ids: string[] = [];

    for (const item of items) {
      const vehicle = app.vehicles.find((v) => v.id === item.vehicleId);
      const customer = app.customers.find((c) => c.id === item.customerId);
      if (!vehicle || !customer) continue;

      const start = new Date(`${item.search.pickupDate}T12:00:00`);
      const end = new Date(`${item.search.returnDate}T12:00:00`);
      const days = Math.max(
        1,
        Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
      );
      const coupon = ops.coupons.find((c) => c.code === item.search.coupon);
      const priced = quote({
        vehicle: vehicle.id,
        from: item.search.pickupDate,
        days,
        weekly: vehicle.weeklyPrice,
        daily: vehicle.pricePerDay,
        tax: app.settings.taxRatePercent / 100,
        coupon,
        rules: ops.rules,
        extras: item.extras,
        options: SEED_ADD_ONS,
      });

      const id = `YP-${Math.floor(1100 + Math.random() * 8800)}`;
      ids.push(id);
      app.addBooking({
        id,
        customerId: customer.id,
        customerName: customer.name,
        customerEmail: customer.email,
        vehicleId: vehicle.id,
        vehicleName: vehicle.name,
        pickupLocation: item.search.pickupLocation,
        returnLocation: item.search.returnLocation,
        pickupDate: item.search.pickupDate,
        returnDate: item.search.returnDate,
        pickupTime: item.search.pickupTime,
        returnTime: item.search.returnTime,
        days,
        baseAmount: priced.baseAmount,
        addOnIds: item.extras,
        addOnsAmount: priced.addOnsAmount,
        discount: priced.discount,
        taxAmount: priced.taxAmount,
        totalAmount: priced.totalAmount,
        paymentMethod: item.paymentMethod,
        status: "Confirmed",
        contractSigned: false,
        assignedStaff: item.assignedStaff,
        createdAt: new Date().toISOString(),
        payments: [],
      });
    }

    return { result: { ids } };
  }

  return { result: { ids: [] } };
}
