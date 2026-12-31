import type { Booking, Vehicle } from "./types";

export type ChartTimeRange = "7D" | "30D" | "90D";

export function roundCurrency(value: number): number {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

export function hasReservation(
  bookings: Booking[],
  vehicleId: string,
  startDate: string,
  endDate: string
): boolean {
  return bookings.some((b) => {
    if (b.vehicleId !== vehicleId) return false;
    if (b.status === "Cancelled" || b.status === "Failed") return false;
    return b.pickupDate < endDate && b.returnDate > startDate;
  });
}

export function computeAdminKpis(bookings: Booking[], vehicles: Vehicle[]) {
  const valid = bookings.filter(
    (b) => b.status !== "Cancelled" && b.status !== "Failed"
  );
  const totalRevenue = roundCurrency(
    valid.reduce((sum, b) => sum + b.totalAmount, 0)
  );
  const activeRentals = bookings.filter((b) => b.status === "Active").length;
  const availableVehicles = vehicles.filter((v) => v.status === "Available").length;
  return {
    totalRevenue,
    revenueGrowthPercent: 14.2,
    totalBookings: valid.length,
    bookingGrowthPercent: 9.8,
    activeRentals,
    availableVehicles,
  };
}

export function buildAdminTimeSeries(
  bookings: Booking[],
  range: ChartTimeRange
): Array<{ label: string; revenue: number; bookings: number }> {
  const buckets = range === "7D" ? 7 : range === "30D" ? 10 : 12;
  const baseRevenue = bookings
    .filter((b) => b.status !== "Cancelled" && b.status !== "Failed")
    .reduce((sum, b) => sum + b.totalAmount, 0);
  const avg = Math.max(420, baseRevenue / Math.max(1, buckets));

  return Array.from({ length: buckets }, (_, idx) => {
    const wave = 0.72 + ((idx * 37) % 10) * 0.065;
    const rev = roundCurrency(avg * wave);
    const label =
      range === "7D"
        ? `Day ${idx + 1}`
        : range === "30D"
          ? `P${idx + 1}`
          : `W${idx + 1}`;
    return {
      label,
      revenue: rev,
      bookings: Math.max(1, Math.round(rev / 480)),
    };
  });
}
