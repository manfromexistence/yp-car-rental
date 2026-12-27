import { rentalQuote } from '@/lib/quote-rental';
import { useOps } from '@/store/operations';
import { useAppStore } from '@/store/useAppStore';
import { useCmsStore } from '@/store/cms-store';
import type { Vehicle } from '@/lib/types';

export function useRentalQuote(vehicle: Vehicle, extras: string[] = []) {
  const search = useAppStore((s) => s.searchCriteria);
  const bookings = useAppStore((s) => s.bookings);
  const minimum = useAppStore((s) => s.settings.minimumRentalDays);
  const tax = useAppStore((s) => s.settings.taxRatePercent);
  const listing = useCmsStore((s) => s.data.fleet.vehicles.find((v) => v.id === vehicle.id));
  const rules = useOps((s) => s.rules),
    coupons = useOps((s) => s.coupons);
  return rentalQuote(vehicle,extras,search,bookings,minimum,tax,listing,rules,coupons)
}
