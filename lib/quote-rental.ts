import { minutes, quote, type RateRule, type Coupon } from './operations';
import type { Booking, SearchCriteria, Vehicle } from './types';
import type { CmsFleetVehicle } from './cms-defaults';
import { SEED_ADD_ONS } from '@/lib/mock-data';
import { calculateDaysBetween, hasReservation, roundCurrency } from '@/lib/rental-logic';

export function rentalQuote(
  vehicle: Vehicle,
  extras: string[],
  search: SearchCriteria,
  bookings: Booking[],
  minimum: number,
  tax: number,
  listing: CmsFleetVehicle | undefined,
  rules: RateRule[],
  coupons: Coupon[],
) {
  const weekly = listing?.weeklyPrice ?? vehicle.weeklyPrice;
  const daily = listing?.pricePerDay ?? roundCurrency(weekly / 7);
  const { pickupDate, returnDate, pickupLocation, returnLocation, pickupTime, returnTime } = search;
  const days = calculateDaysBetween(pickupDate, returnDate);
  const code = search.coupon?.trim().toUpperCase();
  const coupon = coupons.find((c) => c.code === code && c.expires >= new Date().toISOString().slice(0, 10));
  const hourly = search.unit === 'Hourly';
  const start = minutes(pickupTime),
    end = minutes(returnTime);
  const hours = Math.ceil((end - start) / 60);
  const price = quote({
    vehicle: vehicle.id,
    from: pickupDate,
    days,
    weekly,
    daily,
    hourly: listing?.hourlyPrice,
    monthly: listing?.monthlyPrice,
    unit: search.unit,
    hours,
    rules,
    extras,
    options: SEED_ADD_ONS,
    tax: tax / 100,
    coupon,
  });
  const error =
    search.unit === 'Weekly' && days < 7
      ? 'Select at least seven days for weekly pricing.'
      : search.unit === 'Monthly' && days < 30
        ? 'Select at least 30 days for monthly pricing.'
        : !Number.isFinite(start + end)
          ? 'Enter valid times such as 10:00 AM.'
          : hourly && (pickupDate !== returnDate || hours <= 0)
            ? 'For hourly rentals select the same date and a later return time.'
            : code && !coupon
              ? 'Coupon is invalid or expired.'
              : price.error
                ? price.error
                : !pickupLocation.trim() || !returnLocation.trim() || !pickupTime || !returnTime
                  ? 'Enter both locations and times.'
                  : !pickupDate || !returnDate || (!hourly && pickupDate >= returnDate)
                    ? 'Choose a return date after pickup.'
                    : days < minimum
                      ? `Select at least ${minimum} rental days.`
                      : vehicle.status !== 'Available' || (listing && listing.status !== 'Available')
                        ? 'This vehicle is currently unavailable.'
                        : hasReservation(bookings, vehicle.id, pickupDate, returnDate, pickupTime, returnTime)
                          ? 'Already reserved for these dates. Choose another period.'
                          : null;
  return {
    listing,
    search,
    minimum,
    price,
    daily,
    weekly,
    error,
    seasons: rules.filter((r) => r.vehicle === vehicle.id),
  };
}
