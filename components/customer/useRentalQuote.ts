import { useEffect, useState } from 'react';
import { mobileWP, wp, type Quote } from '@/lib/native-bridge';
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
  const key = JSON.stringify({ ...search, vehicleId: vehicle.id, addOnIds: extras });
  const [result, setResult] = useState<{ key: string; price?: Quote; error?: string }>();
  useEffect(() => {
    if (!mobileWP) return;
    let active = true;
    wp.quote(JSON.parse(key)).then(
      (price) => {
        if (active) setResult({ key, price });
      },
      (err) => {
        if (active) setResult({ key, error: String(err) });
      },
    );
    return () => {
      active = false;
    };
  }, [key]);
  const local = rentalQuote(vehicle, extras, search, bookings, minimum, tax, listing, rules, coupons);

  if (!mobileWP) return local;
  const current = result?.key === key ? result : undefined;
  return {
    ...local,
    price: {
      ...local.price,
      ...(current?.price ?? { baseAmount: 0, addOnsAmount: 0, taxAmount: 0, totalAmount: 0 }),
    },
    error: current?.price ? null : (current?.error ?? 'Getting quote…'),
  };
}
