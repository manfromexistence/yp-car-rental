import { minutes } from './time';
import type { AddOnOption, Booking, InspectionRecord, Vehicle, VehicleCategory } from './types';

export const DEFAULT_TAX_RATE = 0.15;

export interface PriceBreakdown {
  days: number;
  baseAmount: number;
  addOnsAmount: number;
  subtotal: number;
  taxAmount: number;
  totalAmount: number;
}

export function roundCurrency(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function calculateDaysBetween(pickupDate: string, returnDate: string, minDays = 1): number {
  const start = new Date(`${pickupDate}T10:00:00`);
  const end = new Date(`${returnDate}T10:00:00`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return minDays;
  }
  const diffMs = end.getTime() - start.getTime();
  const rawDays = Math.round(diffMs / (1000 * 60 * 60 * 24));
  return Math.max(minDays, rawDays);
}

export function calculateRentalPrice(
  weeklyPrice: number,
  days: number,
  selectedAddOnIds: string[],
  allAddOns: AddOnOption[],
  taxRate = DEFAULT_TAX_RATE,
  dailyPrice = roundCurrency(weeklyPrice / 7),
): PriceBreakdown {
  const billedDays = Math.max(1, Math.ceil(days));
  const weeks = billedDays / 7;
  const baseAmount = roundCurrency(billedDays < 7 ? dailyPrice * billedDays : weeklyPrice * weeks);
  const addOnsAmount = roundCurrency(
    selectedAddOnIds.reduce((sum, id) => {
      const option = allAddOns.find((item) => item.id === id);
      if (!option) return sum;
      if (typeof option.priceFlat === 'number') {
        return sum + option.priceFlat;
      }
      return sum + option.pricePerWeek * Math.max(1, weeks);
    }, 0),
  );
  const subtotal = roundCurrency(baseAmount + addOnsAmount);
  const taxAmount = roundCurrency(subtotal * taxRate);
  const totalAmount = roundCurrency(subtotal + taxAmount);

  return {
    days: billedDays,
    baseAmount,
    addOnsAmount,
    subtotal,
    taxAmount,
    totalAmount,
  };
}

export interface VehicleFilterParams {
  category: 'All' | VehicleCategory;
  searchQuery?: string;
  maxWeeklyPrice?: number;
  minSeats?: number;
  transmission?: 'All' | 'Auto' | 'Manual';
  sortBy: 'recommended' | 'price_asc' | 'price_desc' | 'rating_desc';
  onlyAvailable?: boolean;
}

export function filterAndSortVehicles(vehicles: Vehicle[], params: VehicleFilterParams): Vehicle[] {
  const query = (params.searchQuery ?? '').trim().toLowerCase();

  const filtered = vehicles.filter((vehicle) => {
    if (params.onlyAvailable && vehicle.status === 'Maintenance') return false;
    if (params.category !== 'All' && vehicle.category !== params.category) return false;
    if (typeof params.maxWeeklyPrice === 'number' && vehicle.weeklyPrice > params.maxWeeklyPrice) {
      return false;
    }
    if (typeof params.minSeats === 'number' && vehicle.seats < params.minSeats) {
      return false;
    }
    if (
      params.transmission &&
      params.transmission !== 'All' &&
      vehicle.transmission !== params.transmission
    ) {
      return false;
    }
    if (query) {
      const haystack =
        `${vehicle.name} ${vehicle.subtitle} ${vehicle.category} ${vehicle.location}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });

  const sorted = [...filtered];
  if (params.sortBy === 'price_asc') {
    sorted.sort((a, b) => a.weeklyPrice - b.weeklyPrice);
  } else if (params.sortBy === 'price_desc') {
    sorted.sort((a, b) => b.weeklyPrice - a.weeklyPrice);
  } else if (params.sortBy === 'rating_desc') {
    sorted.sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
  }
  return sorted;
}

export interface StaffKpis {
  pickups: number;
  returns: number;
  pending: number;
  activeRentals: number;
}

export interface AdminKpis {
  totalRevenue: number;
  revenueGrowthPercent: number;
  totalBookings: number;
  bookingGrowthPercent: number;
  activeRentals: number;
  availableVehicles: number;
}

export function computeStaffKpis(bookings: Booking[], inspections: InspectionRecord[]): StaffKpis {
  const upcoming = bookings.filter((b) => b.status === 'Confirmed');
  const active = bookings.filter((b) => b.status === 'Active');
  return {
    pickups: upcoming.length,
    returns: active.length,
    pending: [...upcoming, ...active].filter(
      (b) =>
        !inspections.some(
          (i) => i.bookingId === b.id && i.stage === (b.status === 'Active' ? 'Return' : 'Pickup'),
        ),
    ).length,
    activeRentals: active.length,
  };
}

function ledgerEvents(bookings: Booking[]) {
  return bookings.flatMap((b) =>
    (b.payments ?? [])
      .filter((e) => e.kind === 'Payment' || e.kind === 'Refund')
      .map((e) => ({ at: Date.parse(e.at), amount: e.kind === 'Refund' ? -e.amount : e.amount })),
  );
}
export function computeAdminKpis(bookings: Booking[], vehicles: Vehicle[]): AdminKpis {
  const reservations = bookings.filter((b) => !['Cancelled', 'Failed'].includes(b.status));
  const active = reservations.filter((b) => b.status === 'Active');
  const payments = ledgerEvents(bookings);
  const now = Date.now(),
    period = 30 * 86400000;
  function growth(events: { at: number; amount: number }[]) {
    const total = (end: number) =>
      events.reduce((sum, e) => sum + (e.at > end - period && e.at <= end ? e.amount : 0), 0);
    const previous = total(now - period);
    return previous > 0 ? Math.round((100 * (total(now) - previous)) / previous) : 0;
  }
  return {
    totalRevenue: roundCurrency(payments.reduce((sum, e) => sum + e.amount, 0)),
    revenueGrowthPercent: growth(payments),
    totalBookings: reservations.length,
    bookingGrowthPercent: growth(reservations.map((b) => ({ at: Date.parse(b.createdAt), amount: 1 }))),
    activeRentals: active.length,
    availableVehicles: vehicles.filter(
      (v) => v.status === 'Available' && !active.some((b) => b.vehicleId === v.id),
    ).length,
  };
}

export function generateBookingId(existingBookings: Booking[]): string {
  const existingNumbers = existingBookings
    .map((b) => parseInt(b.id.replace(/[^0-9]/g, ''), 10))
    .filter((n) => !Number.isNaN(n));
  const maxNum = existingNumbers.length > 0 ? Math.max(...existingNumbers) : 4278;
  return `#YP-${maxNum + 1}`;
}

export type ChartTimeRange = '7D' | '30D' | '90D';

export function buildBookingTrendSeries(
  bookings: Booking[],
): Array<{ label: string; bookings: number; revenue: number }> {
  return buildAdminTimeSeries(bookings, '30D');
}

export function buildAdminTimeSeries(
  bookings: Booking[],
  range: ChartTimeRange = '30D',
): Array<{ label: string; bookings: number; revenue: number }> {
  const days = parseInt(range, 10);
  const now = new Date();
  const end = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
  const payments = ledgerEvents(bookings);
  const reservations = bookings.filter((b) => !['Cancelled', 'Failed'].includes(b.status));
  const format = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
  return Array.from({ length: days }, (_, i) => {
    const start = end - (days - i) * 86400000;
    const included = (ts: number) => ts >= start && ts < start + 86400000;
    return {
      label: format.format(start),
      bookings: reservations.filter((b) => included(Date.parse(b.createdAt))).length,
      revenue: roundCurrency(payments.reduce((sum, e) => sum + (included(e.at) ? e.amount : 0), 0)),
    };
  });
}

export function hasReservation(
  bookings: Booking[],
  vehicleId: string,
  from: string,
  to: string,
  start = '10:00 AM',
  end = '10:00 AM',
) {
  const stamp = (day: string, time: string) => Date.parse(day + 'T00:00:00Z') + minutes(time) * 60000;
  return bookings.some(
    (b) =>
      b.vehicleId === vehicleId &&
      !['Cancelled', 'Completed', 'Failed'].includes(b.status) &&
      stamp(b.pickupDate, b.pickupTime) < stamp(to, end) &&
      stamp(from, start) < stamp(b.returnDate, b.returnTime),
  );
}
