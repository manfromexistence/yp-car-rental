'use client';

import React, { useState } from 'react';
import {
  ArrowLeft,
  CalendarPlus,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Lock,
  MapPin,
  Shield,
  Smartphone,
  Wallet,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useAppStore } from '@/store/useAppStore';
import { queueAction, getSyncUser, refreshWorkspace } from '@/store/sync';
import { SEED_ADD_ONS } from '@/lib/mock-data';
import { balance } from '@/lib/operations';
import { useRentalQuote } from './useRentalQuote';
import { bookingPaymentSchema } from '@/lib/schemas';
import { downloadBookingIcs } from '@/lib/ics';
import { VehicleImage } from '@/components/shell/VehicleImage';
import { ShimmerButton } from '@/components/registries/ShimmerButton';
import { Button, Card } from '@/components/ui/primitives';
import { cn, formatCurrency, formatDateCompact, formatDateWithWeekday } from '@/lib/utils';
import type { Booking, PaymentMethodId, Vehicle } from '@/lib/types';

const PAYMENT_METHODS: Array<{
  id: PaymentMethodId;
  label: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'card', label: 'Credit / Debit Card', subtitle: 'Visa, Mastercard, Amex', icon: CreditCard },
  { id: 'paypal', label: 'PayPal', subtitle: 'Fast checkout with buyer protection', icon: Wallet },
  { id: 'apple_pay', label: 'Apple Pay', subtitle: 'One-tap biometric confirmation', icon: Smartphone },
  { id: 'google_pay', label: 'Google Pay', subtitle: 'Saved wallet cards', icon: Wallet },
];

export function BookingFlowView({
  vehicle,
  onBack,
  onCompleteViewBooking,
}: {
  vehicle: Vehicle;
  onBack: () => void;
  onCompleteViewBooking: () => void;
}) {
  const search = useAppStore((s) => s.searchCriteria);
  const [saving, setSaving] = useState(false);
  const settings = useAppStore((s) => s.settings);
  const showToast = useAppStore((s) => s.showToast);
  const viewMode = useAppStore((s) => s.viewMode);

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [selectedAddOns, setSelectedAddOns] = useState<string[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('card');
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);
  const [copied, setCopied] = useState(false);

  const { price, error, listing } = useRentalQuote(vehicle, selectedAddOns);

  const [plan, setPlan] = useState('Full payment');
  const [advance, setAdvance] = useState('');
  const payNow = plan === 'Full payment' ? price.totalAmount : plan === 'Pay at pickup' ? 0 : Number(advance);

  const toggleAddOn = (id: string) => {
    setSelectedAddOns((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const handlePayNow = async () => {
    if (saving) return;
    if (error) return setPaymentError(error);
    if (
      plan === 'Booking deposit' &&
      (!Number.isFinite(payNow) ||
        payNow <= 0 ||
        payNow >= price.totalAmount ||
        Number(payNow.toFixed(2)) !== payNow)
    )
      return setPaymentError('Enter a deposit less than the invoice total, with at most two decimal places.');
    const res = bookingPaymentSchema.safeParse({ paymentMethod, agreedToTerms });
    if (!res.success) {
      setPaymentError(res.error.issues[0]?.message ?? 'Please agree to the terms to continue.');
      return;
    }
    setPaymentError(null);
    setSaving(true);
    try {
      if (!getSyncUser()) await refreshWorkspace(true);
      if (!getSyncUser()) {
        location.assign('/sign-in/?redirect_url=' + encodeURIComponent(location.pathname));
        return;
      }
      const response = await queueAction('booking.create', {
        vehicleId: vehicle.id,
        search,
        extras: selectedAddOns,
        paymentMethod,
        agreedToTerms,
        payNow,
        expected: price.totalAmount,
      });
      const created = response?.state?.bookings?.find((b: Booking) => b.id === response.result?.id);
      if (!created) {
        setPaymentError('Reservation not confirmed. Check availability and try again.');
        return;
      }
      setConfirmedBooking(created);
      setStep(4);
    } finally {
      setSaving(false);
    }
  };

  const handleCopyId = async () => {
    if (!confirmedBooking) return;
    try {
      await navigator.clipboard.writeText(confirmedBooking.id);
    } catch {
      // Clipboard fallback silently handled
    }
    setCopied(true);
    showToast({ title: `Copied ${confirmedBooking.id}`, variant: 'info' });
    setTimeout(() => setCopied(false), 1800);
  };

  // STEP 4: BOOKING CONFIRMED
  if (step === 4 && confirmedBooking) {
    return (
      <div
        className={cn(
          'flex flex-1 flex-col items-center justify-center py-8 text-center',
          viewMode === 'desktop' ? 'mx-auto max-w-md' : 'px-5',
        )}
      >
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 260, damping: 18 }}
          className="flex h-20 w-20 items-center justify-center rounded-full bg-[#10B981] text-white shadow-lg shadow-[#10B981]/30"
        >
          <Check className="h-10 w-10" strokeWidth={3} />
        </motion.div>

        <h1 className="mt-6 text-2xl font-extrabold text-[#0B1F4B]">Booking Confirmed!</h1>
        <p className="mt-1.5 text-sm text-[#64748B]">Your vehicle has been successfully reserved.</p>

        <Card className="mt-6 w-full p-4 text-left">
          <div className="flex items-center justify-between border-b border-[#E6ECF5] pb-3">
            <div>
              <p className="text-[11px] font-medium text-[#64748B]">Booking ID</p>
              <p className="font-mono text-base font-bold text-[#0B1F4B] tabular-nums">
                {confirmedBooking.id}
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopyId}
              aria-label="Copy Booking ID"
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EBF1FF] text-[#1D5BFF] hover:bg-[#DCE7FF]"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            </button>
          </div>

          <div className="mt-3 space-y-2 text-xs text-[#334155]">
            <div className="flex items-center justify-between">
              <span className="text-[#64748B]">Vehicle</span>
              <span className="font-bold text-[#0F172A]">{confirmedBooking.vehicleName}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#64748B]">Dates</span>
              <span className="font-semibold tabular-nums">
                {formatDateCompact(confirmedBooking.pickupDate)} –{' '}
                {formatDateCompact(confirmedBooking.returnDate)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#64748B]">Location</span>
              <span className="font-semibold">{confirmedBooking.pickupLocation}</span>
            </div>
            <div className="flex items-center justify-between border-t border-[#E6ECF5] pt-2">
              <span className="font-semibold text-[#0F172A]">Paid</span>
              <span className="text-sm font-extrabold text-[#10B981] tabular-nums">
                {formatCurrency(balance(confirmedBooking).paid)}
              </span>
            </div>
            <p>Balance at pickup · {formatCurrency(balance(confirmedBooking).due)}</p>
            {!!confirmedBooking.securityDeposit && (
              <p>Refundable security deposit · {formatCurrency(confirmedBooking.securityDeposit)}</p>
            )}
          </div>
        </Card>

        <div className="mt-6 w-full space-y-2.5">
          <Button size="lg" className="w-full" onClick={onCompleteViewBooking}>
            View Booking
          </Button>
          <Button
            variant="outline"
            size="lg"
            className="w-full"
            onClick={() => {
              downloadBookingIcs(confirmedBooking);
              showToast({
                title: 'Calendar file downloaded',
                description: `${confirmedBooking.id}.ics ready to import.`,
                variant: 'success',
              });
            }}
          >
            <CalendarPlus className="h-4 w-4 text-[#1D5BFF]" />
            Add to Calendar
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className={cn('space-y-4 pb-6', viewMode === 'desktop' ? 'mx-auto max-w-2xl' : 'px-4 pt-3')}>
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => (step === 1 ? onBack() : setStep((prev) => (prev - 1) as 1 | 2 | 3))}
          aria-label="Go back"
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E6ECF5] bg-white text-[#0F172A] hover:bg-[#F5F7FB]"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="text-lg font-extrabold text-[#0B1F4B]">
          {step === 3 ? 'Payment' : 'Book Your Vehicle'}
        </h1>
      </div>

      {/* 3-Step Stepper */}
      <div className="flex items-center justify-between px-2" aria-label="Booking progress">
        {[
          { num: 1, label: 'Details' },
          { num: 2, label: 'Add-ons' },
          { num: 3, label: 'Payment' },
        ].map((item, idx) => {
          const active = step === item.num;
          const done = step > item.num;
          return (
            <React.Fragment key={item.num}>
              <div className="flex flex-col items-center gap-1">
                <div
                  className={cn(
                    'flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold tabular-nums',
                    active && 'bg-[#1D5BFF] text-white',
                    done && 'bg-[#10B981] text-white',
                    !active && !done && 'bg-[#E2E8F0] text-[#64748B]',
                  )}
                >
                  {done ? <Check className="h-3.5 w-3.5" /> : item.num}
                </div>
                <span
                  className={cn('text-[11px] font-semibold', active ? 'text-[#1D5BFF]' : 'text-[#64748B]')}
                >
                  {item.label}
                </span>
              </div>
              {idx < 2 && (
                <div
                  className={cn(
                    'mb-4 h-[2px] flex-1 mx-2 rounded-full',
                    step > item.num ? 'bg-[#10B981]' : 'bg-[#E2E8F0]',
                  )}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>

      {/* STEP 1: DETAILS */}
      {step === 1 && (
        <div className="space-y-4">
          <Card className="p-4 space-y-4">
            <h2 className="text-sm font-bold text-[#0F172A]">Booking Details</h2>
            <div className="flex items-center gap-3 rounded-xl bg-[#F8FAFC] p-2.5">
              <VehicleImage
                src={vehicle.imageUrl}
                alt={vehicle.name}
                category={vehicle.category}
                className="h-14 w-20 shrink-0 rounded-lg"
              />
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-[#0F172A]">{vehicle.name}</p>
                <p className="text-xs text-[#64748B]">
                  {vehicle.category} · {vehicle.seats} seats · {vehicle.transmission}
                </p>
              </div>
            </div>

            <div className="space-y-3 border-t border-[#E6ECF5] pt-3 text-xs">
              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#0B1F4B]" />
                <div>
                  <p className="font-semibold text-[#64748B]">Pickup</p>
                  <p className="font-bold text-[#0F172A]">{search.pickupLocation}</p>
                  <p className="text-[#64748B] tabular-nums">
                    {formatDateWithWeekday(search.pickupDate)} · {search.pickupTime}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#1D5BFF]" />
                <div>
                  <p className="font-semibold text-[#64748B]">Return</p>
                  <p className="font-bold text-[#0F172A]">{search.returnLocation}</p>
                  <p className="text-[#64748B] tabular-nums">
                    {formatDateWithWeekday(search.returnDate)} · {search.returnTime}
                  </p>
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-4 space-y-2.5">
            <h2 className="text-sm font-bold text-[#0F172A]">Rental Summary</h2>
            <div className="flex justify-between text-xs text-[#475569]">
              <span>Rental ({price.unit})</span>
              <span className="font-semibold tabular-nums">{formatCurrency(price.baseAmount)}</span>
            </div>
            {price.addOnsAmount > 0 && (
              <div className="flex justify-between text-xs text-[#475569]">
                <span>Selected Add-ons</span>
                <span className="font-semibold tabular-nums">{formatCurrency(price.addOnsAmount)}</span>
              </div>
            )}
            <div className="flex justify-between text-xs text-[#475569]">
              <span>Taxes &amp; Fees</span>
              <span className="font-semibold tabular-nums">{formatCurrency(price.taxAmount)}</span>
            </div>
            {price.discount > 0 && <p className="text-sm">Discount −{formatCurrency(price.discount)}</p>}
            <div className="flex justify-between border-t border-[#E6ECF5] pt-2.5 text-sm font-extrabold text-[#0B1F4B]">
              <span>Total</span>
              <span className="tabular-nums">{formatCurrency(price.totalAmount)}</span>
            </div>
          </Card>

          <Button size="lg" className="w-full" onClick={() => setStep(2)}>
            Continue
          </Button>
        </div>
      )}

      {/* STEP 2: ADD-ONS */}
      {step === 2 && (
        <div className="space-y-4">
          <div className="space-y-2.5">
            {SEED_ADD_ONS.map((addon) => {
              const selected = selectedAddOns.includes(addon.id);
              return (
                <button
                  key={addon.id}
                  type="button"
                  onClick={() => toggleAddOn(addon.id)}
                  className={cn(
                    'flex w-full items-start gap-3 rounded-2xl border p-4 text-left transition-all',
                    selected
                      ? 'border-[#1D5BFF] bg-[#EBF1FF]/60 shadow-sm'
                      : 'border-[#E6ECF5] bg-white hover:border-[#CBD5E1]',
                  )}
                >
                  <div
                    className={cn(
                      'mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl',
                      selected ? 'bg-[#1D5BFF] text-white' : 'bg-[#F1F5F9] text-[#475569]',
                    )}
                  >
                    {selected ? <CheckCircle2 className="h-4.5 w-4.5" /> : <Shield className="h-4.5 w-4.5" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-[#0F172A]">{addon.name}</p>
                    <p className="mt-0.5 text-xs text-[#64748B]">{addon.description}</p>
                  </div>
                  <span className="shrink-0 text-xs font-bold text-[#0B1F4B] tabular-nums">
                    +{formatCurrency(addon.pricePerWeek)}/wk
                  </span>
                </button>
              );
            })}
          </div>

          <Card className="p-4 space-y-2">
            <div className="flex justify-between text-xs text-[#475569]">
              <span>Base Rental ({price.unit})</span>
              <span className="tabular-nums font-semibold">{formatCurrency(price.baseAmount)}</span>
            </div>
            <div className="flex justify-between text-xs text-[#475569]">
              <span>Add-ons</span>
              <span className="tabular-nums font-semibold">{formatCurrency(price.addOnsAmount)}</span>
            </div>
            <div className="flex justify-between text-xs text-[#475569]">
              <span>Taxes &amp; Fees ({settings.taxRatePercent}%)</span>
              <span className="tabular-nums font-semibold">{formatCurrency(price.taxAmount)}</span>
            </div>
            {price.discount > 0 && <p className="text-sm">Discount −{formatCurrency(price.discount)}</p>}
            <div className="flex justify-between border-t border-[#E6ECF5] pt-2 text-sm font-extrabold text-[#0B1F4B]">
              <span>Updated Total</span>
              <span className="tabular-nums">{formatCurrency(price.totalAmount)}</span>
            </div>
          </Card>

          <Button size="lg" className="w-full" onClick={() => setStep(3)}>
            Continue to Payment
          </Button>
        </div>
      )}

      {/* STEP 3: PAYMENT */}
      {step === 3 && (
        <div className="space-y-4">
          <Card className="p-4">
            <p className="text-xs font-medium text-[#64748B]">Total Amount</p>
            <p
              data-testid="payment-total"
              className="mt-1 text-3xl font-extrabold text-[#0B1F4B] tabular-nums"
            >
              {formatCurrency(price.totalAmount)}
            </p>
          </Card>

          <Card className="space-y-3 p-4 text-sm">
            <label className="grid gap-1">
              Payment timing
              <select
                className="rounded-xl border p-3"
                value={plan}
                onChange={(e) => {
                  setPlan(e.target.value);
                  setPaymentError(null);
                }}
              >
                <option>Full payment</option>
                <option>Booking deposit</option>
                <option>Pay at pickup</option>
              </select>
            </label>
            {plan === 'Booking deposit' && (
              <input
                aria-label="Booking deposit"
                placeholder="Booking deposit"
                type="number"
                min="0.01"
                step="0.01"
                className="w-full rounded-xl border p-3"
                value={advance}
                onChange={(e) => setAdvance(e.target.value)}
              />
            )}
            <p>
              Due now {formatCurrency(payNow)} · At pickup{' '}
              {formatCurrency(Math.max(0, price.totalAmount - payNow))}
            </p>
            {!!listing?.securityDeposit && (
              <p>Separate refundable deposit at pickup · {formatCurrency(listing.securityDeposit)}</p>
            )}
          </Card>
          <div
            className="space-y-2.5"
            hidden={plan === 'Pay at pickup'}
            role="radiogroup"
            aria-label="Payment method"
          >
            {PAYMENT_METHODS.map((pm) => {
              const Icon = pm.icon;
              const selected = paymentMethod === pm.id;
              return (
                <button
                  key={pm.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setPaymentMethod(pm.id)}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-2xl border p-3.5 text-left transition-all',
                    selected
                      ? 'border-[#1D5BFF] bg-[#EBF1FF]/60 shadow-sm'
                      : 'border-[#E6ECF5] bg-white hover:border-[#CBD5E1]',
                  )}
                >
                  <div
                    className={cn(
                      'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
                      selected ? 'bg-[#1D5BFF] text-white' : 'bg-[#F1F5F9] text-[#0B1F4B]',
                    )}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-[#0F172A]">{pm.label}</p>
                    <p className="text-[11px] text-[#64748B]">{pm.subtitle}</p>
                  </div>
                  <span
                    className={cn(
                      'flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2',
                      selected ? 'border-[#1D5BFF]' : 'border-[#CBD5E1]',
                    )}
                  >
                    {selected && <span className="h-2.5 w-2.5 rounded-full bg-[#1D5BFF]" />}
                  </span>
                </button>
              );
            })}
          </div>

          <label className="flex cursor-pointer items-start gap-2.5 rounded-xl bg-white p-3 border border-[#E6ECF5]">
            <input
              type="checkbox"
              checked={agreedToTerms}
              onChange={(e) => {
                setAgreedToTerms(e.target.checked);
                if (e.target.checked) setPaymentError(null);
              }}
              className="mt-0.5 h-4 w-4 accent-[#1D5BFF]"
            />
            <span className="text-xs leading-snug text-[#475569]">
              I agree to the{' '}
              <span className="font-semibold text-[#1D5BFF]">Rental Terms &amp; Conditions</span>
            </span>
          </label>

          {paymentError && <p className="text-xs font-semibold text-[#EF4444]">{paymentError}</p>}

          <ShimmerButton size="lg" className="w-full" disabled={saving} onClick={handlePayNow}>
            {plan === 'Pay at pickup' ? 'Reserve now' : 'Pay Now'}
          </ShimmerButton>
          <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#64748B]">
            <Lock className="h-3.5 w-3.5" />
            Simulated payment. No funds will be transferred.
          </p>
        </div>
      )}
    </div>
  );
}
