import type { Booking, AddOnOption } from './types';
import { calculateRentalPrice, roundCurrency } from './rental-logic';

export type Unit = 'Daily' | 'Weekly' | 'Hourly' | 'Monthly';
export type RateRule = {
  id: string;
  vehicle: string;
  from: string;
  to: string;
  unit: Unit;
  kind: 'Fixed' | 'Percent' | 'Blocked' | 'Reset';
  amount: number;
  weekdays: number[];
  minimum: number;
  name: string;
};
export type Coupon = { code: string; amount: number; percent: boolean; expires: string };
export type Entry = {
  id: string;
  at: string;
  kind: 'Payment' | 'Refund' | 'Deposit' | 'Release' | 'Unverified' | 'Rejected';
  amount: number;
  reference: string;
  method: string;
  source?: string;
};
export function shift(day: string, n: number) {
  const d = new Date(day + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
export function rateAt(
  rules: RateRule[],
  vehicle: string,
  date: string,
  unit: Unit,
  base: number,
  days = 1,
) {
  const weekday = new Date(date + 'T00:00:00Z').getUTCDay();
  const rule = rules.find(
    (r) =>
      r.vehicle === vehicle &&
      r.from <= date &&
      r.to >= date &&
      r.minimum <= days &&
      (!r.weekdays.length || r.weekdays.includes(weekday)) &&
      (r.unit === unit || r.kind === 'Blocked'),
  );
  if (!rule || rule.kind === 'Reset') return base;
  if (rule.kind === 'Blocked') return null;
  return roundCurrency(rule.kind === 'Fixed' ? rule.amount : base * (1 + rule.amount / 100));
}
export { minutes } from './time';
export function quote(input: {
  vehicle: string;
  from: string;
  days: number;
  weekly: number;
  daily: number;
  hourly?: number;
  monthly?: number;
  unit?: Unit;
  hours?: number;
  rules: RateRule[];
  extras: string[];
  options: AddOnOption[];
  tax: number;
  coupon?: Coupon;
}) {
  const { vehicle, from, days, daily, weekly, rules, extras, options, tax, coupon } = input;
  const unit = input.unit ?? (days >= 7 ? 'Weekly' : 'Daily');
  const price = calculateRentalPrice(weekly, days, extras, options, tax, daily);
  const base = { Hourly: input.hourly ?? 0, Daily: daily, Weekly: weekly, Monthly: input.monthly ?? 0 }[
    unit
  ];
  let error = '',
    sum = 0;
  const valid = Number.isFinite(Date.parse(from)) && days >= 1 && days <= 3660;
  if (!valid) error = 'Choose a valid rental period up to ten years.';
  else if (!base) error = 'This rate is not available.';
  else
    for (let i = 0; i < days; i++) {
      const rate = rateAt(rules, vehicle, shift(from, i), unit, base, days);
      if (rate === null) {
        error = 'The vehicle is blocked for part of this period.';
        break;
      }
      sum += rate * (unit === 'Hourly' ? (input.hours ?? 1) : 1);
    }
  const baseAmount = roundCurrency(sum / { Hourly: 1, Daily: 1, Weekly: 7, Monthly: 30 }[unit]);
  const gross = roundCurrency(baseAmount + price.addOnsAmount);
  const discount = coupon
    ? roundCurrency(Math.min(gross, coupon.percent ? (gross * coupon.amount) / 100 : coupon.amount))
    : 0;
  const subtotal = roundCurrency(gross - discount),
    taxAmount = roundCurrency(subtotal * tax);
  return {
    ...price,
    baseAmount,
    discount,
    subtotal,
    taxAmount,
    totalAmount: roundCurrency(subtotal + taxAmount),
    error,
    unit,
  };
}
export function balance(b: Pick<Booking, 'payments' | 'totalAmount' | 'status'>) {
  const entries = b.payments ?? [];
  const total = (kind: Entry['kind']) =>
    entries.filter((e) => e.kind === kind).reduce((s, e) => s + Math.round(e.amount * 100), 0);
  const paid = (total('Payment') - total('Refund')) / 100,
    held = (total('Deposit') - total('Release')) / 100;
  const pending = entries.filter((e) => e.kind === 'Unverified' && !entries.some((x) => x.source === e.id));
  const voided = ['Cancelled', 'Failed'].includes(b.status);
  const due = roundCurrency((voided ? 0 : b.totalAmount) - paid);
  const status = voided
    ? 'Void'
    : pending.length
      ? 'Unverified'
      : due <= 0
        ? 'Paid'
        : paid > 0
          ? 'Partial'
          : 'Unpaid';
  return { paid, held, pending, due, status } as const;
}
export function post(b: Booking, entry: Entry) {
  const { paid, held, due, pending } = balance(b);
  const amount = entry.amount;
  if (
    !entry.reference.trim() ||
    !Number.isFinite(amount) ||
    amount <= 0 ||
    roundCurrency(amount) !== amount
  )
    throw Error('Provide a reference and positive amount in cents.');
  if (b.payments?.some((e) => e.reference === entry.reference || e.id === entry.id))
    throw Error('Duplicate transaction reference.');
  if (entry.source || entry.kind === 'Rejected') {
    const original = pending.find((e) => e.id === entry.source);
    if (!original || amount !== original.amount || !['Payment', 'Rejected'].includes(entry.kind))
      throw Error('Invalid verification.');
  }
  const limits = {
    Payment: due,
    Unverified: due,
    Refund: paid,
    Deposit: ['Cancelled', 'Failed'].includes(b.status)
      ? 0
      : roundCurrency((b.securityDeposit ?? 0) - held),
    Release: held,
    Rejected: Infinity,
  };
  if (amount > limits[entry.kind]) throw Error('Amount exceeds the remaining balance or deposit.');
  return { ...b, payments: [...(b.payments ?? []), entry] };
}
