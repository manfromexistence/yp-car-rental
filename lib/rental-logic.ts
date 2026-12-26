import type {
  AddOnOption,
  Booking,
  InspectionRecord,
  Vehicle,
  VehicleCategory,
} from './types';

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

export function calculateDaysBetween(pickupDate: string, returnDate: string, minDays = 7): number {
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
  taxRate = DEFAULT_TAX_RATE
): PriceBreakdown {
  const billedDays = Math.max(7, days);
  const weeks = billedDays / 7;
  const baseAmount = roundCurrency(weeklyPrice * weeks);
  const addOnsAmount = roundCurrency(
    selectedAddOnIds.reduce((sum, id) => {
      const option = allAddOns.find((item) => item.id === id);
      if (!option) return sum;
      if (typeof option.priceFlat === 'number') {
        return sum + option.priceFlat;
      }
      return sum + option.pricePerWeek * weeks;
    }, 0)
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

export function filterAndSortVehicles(
  vehicles: Vehicle[],
  params: VehicleFilterParams
): Vehicle[] {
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
    if (params.transmission && params.transmission !== 'All' && vehicle.transmission !== params.transmission) {
      return false;
    }
    if (query) {
      const haystack = `${vehicle.name} ${vehicle.subtitle} ${vehicle.category} ${vehicle.location}`.toLowerCase();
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

const STAFF_BASE_PICKUPS = 7;
const STAFF_BASE_RETURNS = 6;
const STAFF_BASE_PENDING = 2;
const STAFF_BASE_ACTIVE = 11;

const ADMIN_BASE_REVENUE = 24503.87; // + initial $356.13 (#YP-4278) = $24,860.00
const ADMIN_BASE_BOOKINGS = 131; // + initial booking #YP-4278 = 132
const ADMIN_BASE_ACTIVE = 37; // + initial active booking = 38
const ADMIN_BASE_FLEET_AVAILABLE = 17; // + 7 available seeded cars = 24

export function computeStaffKpis(
  bookings: Booking[],
  inspections: InspectionRecord[]
): StaffKpis {
  const nonCancelled = bookings.filter((b) => b.status !== 'Cancelled');
  const pendingInspections = nonCancelled.filter((b) => b.inspectionStatus === 'Pending').length;
  const activeCount = nonCancelled.filter(
    (b) => b.status === 'Confirmed' || b.status === 'Active'
  ).length;
  const completedToday = inspections.length;

  return {
    pickups: STAFF_BASE_PICKUPS + nonCancelled.filter((b) => b.status === 'Confirmed' || b.status === 'Active').length,
    returns: STAFF_BASE_RETURNS + bookings.filter((b) => b.status === 'Completed').length,
    pending: Math.max(0, STAFF_BASE_PENDING + pendingInspections),
    activeRentals: Math.max(0, STAFF_BASE_ACTIVE + activeCount - Math.floor(completedToday / 10)),
  };
}

export function computeAdminKpis(bookings: Booking[], vehicles: Vehicle[]): AdminKpis {
  const revenueBookings = bookings.filter((b) => b.status !== 'Cancelled');
  const addedRevenue = revenueBookings.reduce((sum, b) => sum + b.totalAmount, 0);
  const totalRevenue = roundCurrency(ADMIN_BASE_REVENUE + addedRevenue);
  const totalBookings = ADMIN_BASE_BOOKINGS + revenueBookings.length;
  const activeRentals =
    ADMIN_BASE_ACTIVE +
    revenueBookings.filter((b) => b.status === 'Confirmed' || b.status === 'Active').length;
  const availableVehicles =
    ADMIN_BASE_FLEET_AVAILABLE + vehicles.filter((v) => v.status === 'Available').length;

  const extraCount = Math.max(0, revenueBookings.length - 1);
  return {
    totalRevenue,
    revenueGrowthPercent: 12 + Math.min(18, Math.round(extraCount * 1.5)),
    totalBookings,
    bookingGrowthPercent: 8 + Math.min(14, extraCount),
    activeRentals,
    availableVehicles,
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
  bookings: Booking[]
): Array<{ label: string; bookings: number; revenue: number }> {
  return buildAdminTimeSeries(bookings, '30D');
}

export function buildAdminTimeSeries(
  bookings: Booking[],
  range: ChartTimeRange = '30D'
): Array<{ label: string; bookings: number; revenue: number }> {
  const nonCancelled = bookings.filter((b) => b.status !== 'Cancelled');
  const extraCount = Math.max(0, nonCancelled.length - 1);
  const extraRev = Math.max(
    0,
    nonCancelled.reduce((sum, b) => sum + b.totalAmount, 0) - 356.13
  );

  if (range === '7D') {
    return [
      { label: 'Dec 19', bookings: 4, revenue: 1320 },
      { label: 'Dec 20', bookings: 6, revenue: 1890 },
      { label: 'Dec 21', bookings: 5, revenue: 1640 },
      { label: 'Dec 22', bookings: 8, revenue: 2490 },
      { label: 'Dec 23', bookings: 7, revenue: 2210 },
      { label: 'Dec 24', bookings: 9, revenue: 2940 },
      {
        label: 'Dec 25',
        bookings: 11 + extraCount,
        revenue: Math.round(3580 + extraRev),
      },
    ];
  }

  if (range === '90D') {
    return [
      { label: 'Oct W1', bookings: 24, revenue: 7420 },
      { label: 'Oct W3', bookings: 29, revenue: 9120 },
      { label: 'Nov W1', bookings: 33, revenue: 10340 },
      { label: 'Nov W3', bookings: 38, revenue: 11890 },
      { label: 'Dec W1', bookings: 41, revenue: 12950 },
      { label: 'Dec W2', bookings: 46, revenue: 14560 },
      {
        label: 'Dec W4',
        bookings: 54 + extraCount,
        revenue: Math.round(17240 + extraRev),
      },
    ];
  }

  return [
    { label: 'Dec 1', bookings: 11, revenue: 3620 },
    { label: 'Dec 5', bookings: 16, revenue: 4980 },
    { label: 'Dec 8', bookings: 14, revenue: 4410 },
    { label: 'Dec 12', bookings: 21, revenue: 6520 },
    { label: 'Dec 15', bookings: 19, revenue: 6180 },
    { label: 'Dec 19', bookings: 27, revenue: 8420 },
    {
      label: 'Dec 22',
      bookings: 34 + extraCount,
      revenue: Math.round(10860 + extraRev),
    },
  ];
}

