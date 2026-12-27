'use client';

import React, { useState } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  Fuel,
  Gauge,
  Heart,
  Settings2,
  ShieldCheck,
  Star,
  Users,
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { VehicleImage } from '@/components/shell/VehicleImage';
import { ShimmerButton } from '@/components/registries/ShimmerButton';
import { Button, Card, Modal } from '@/components/ui/primitives';
import { cn, formatCurrency } from '@/lib/utils';
import { useRentalQuote } from './useRentalQuote';
import type { Vehicle } from '@/lib/types';

export function VehicleDetailView({
  vehicle,
  onBack,
  onBookNow,
}: {
  vehicle: Vehicle;
  onBack: () => void;
  onBookNow: () => void;
}) {
  const { listing, search, minimum, price, daily, weekly, error, seasons } = useRentalQuote(vehicle);
  const updateSearch = useAppStore((s) => s.updateSearchCriteria);
  const favorites = useAppStore((s) => s.favorites);
  const toggleFavorite = useAppStore((s) => s.toggleFavorite);
  const viewMode = useAppStore((s) => s.viewMode);

  const [activeSlide, setActiveSlide] = useState(0);
  const [termsOpen, setTermsOpen] = useState(false);

  const isFav = favorites.includes(vehicle.id);
  const slides = vehicle.gallery.length > 0 ? vehicle.gallery : [vehicle.imageUrl];

  return (
    <div className={cn('space-y-4 pb-6', viewMode === 'desktop' ? 'max-w-5xl mx-auto' : 'px-4 pt-3')}>
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to vehicle list"
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E6ECF5] bg-white text-[#0F172A] hover:bg-[#F5F7FB]"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="text-base font-bold text-[#0B1F4B]">Vehicle Details</h1>
        <button
          type="button"
          onClick={() => toggleFavorite(vehicle.id)}
          aria-label={isFav ? 'Remove from favorites' : 'Save to favorites'}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E6ECF5] bg-white text-[#64748B] hover:text-[#EF4444]"
        >
          <Heart className={cn('h-5 w-5', isFav && 'fill-[#EF4444] text-[#EF4444]')} />
        </button>
      </div>

      <div className={cn('grid gap-5', viewMode === 'desktop' && 'lg:grid-cols-[1.2fr_1fr]')}>
        {/* Gallery */}
        <div className="space-y-2.5">
          <div className="relative overflow-hidden rounded-2xl border border-[#E6ECF5] bg-[#F1F5F9]">
            <VehicleImage
              src={slides[activeSlide] ?? vehicle.imageUrl}
              alt={vehicle.name}
              category={vehicle.category}
              className={cn('w-full', viewMode === 'desktop' ? 'h-80' : 'h-48')}
            />
            <span className="absolute bottom-3 right-3 rounded-lg bg-[#0B1F4B]/80 px-2.5 py-1 text-[11px] font-bold text-white tabular-nums backdrop-blur-sm">
              {activeSlide + 1} / {slides.length}
            </span>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {slides.slice(0, 4).map((url, idx) => (
              <button
                key={`${url}-${idx}`}
                type="button"
                onClick={() => setActiveSlide(idx)}
                aria-label={`Show photo ${idx + 1}`}
                className={cn(
                  'overflow-hidden rounded-xl border-2 transition-all',
                  activeSlide === idx
                    ? 'border-[#1D5BFF]'
                    : 'border-transparent opacity-75 hover:opacity-100',
                )}
              >
                <VehicleImage
                  src={url}
                  alt={`${vehicle.name} view ${idx + 1}`}
                  category={vehicle.category}
                  className="h-14 w-full"
                />
              </button>
            ))}
          </div>
        </div>

        {/* Info & CTA */}
        <div className="space-y-4">
          <div>
            <h2 className="text-2xl font-extrabold text-[#0B1F4B]">{vehicle.name}</h2>
            <p className="text-xs text-[#64748B]">
              {vehicle.subtitle} · {vehicle.year} · {vehicle.location}
            </p>
            <div className="mt-2 flex items-center gap-1.5 text-sm">
              <Star className="h-4 w-4 fill-[#F59E0B] text-[#F59E0B]" />
              <span className="font-bold text-[#0F172A] tabular-nums">{vehicle.rating.toFixed(1)}</span>
              <span className="text-xs text-[#64748B] tabular-nums">({vehicle.reviews} reviews)</span>
            </div>
          </div>

          {/* 4-Spec Row */}
          <div className="grid grid-cols-4 gap-2">
            {[
              { icon: Users, label: `${vehicle.seats} Seats` },
              { icon: Settings2, label: vehicle.transmission },
              { icon: Fuel, label: vehicle.fuel },
              { icon: Gauge, label: `${vehicle.mpg} MPG` },
            ].map((spec) => {
              const Icon = spec.icon;
              return (
                <Card
                  key={spec.label}
                  className="flex flex-col items-center justify-center gap-1 py-3 px-1 text-center"
                >
                  <Icon className="h-4 w-4 text-[#0B1F4B]" />
                  <span className="text-[11px] font-semibold text-[#334155] tabular-nums">
                    {spec.label}
                  </span>
                </Card>
              );
            })}
          </div>

          {/* Included Features */}
          <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-[#475569]">
            {vehicle.features.map((feat) => (
              <span key={feat} className="inline-flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5 text-[#10B981]" />
                {feat}
              </span>
            ))}
          </div>

          {/* Price Card */}
          <Card className="p-4">
            <h2 className="font-bold text-[#0B1F4B]">Book this vehicle</h2>
            <p className="mt-1 text-sm text-slate-600">
              {formatCurrency(daily)} / day · {formatCurrency(weekly)} / week
            </p>
            {seasons.length > 0 && (
              <details className="my-2 text-sm">
                <summary className="cursor-pointer font-semibold">
                  Seasonal pricing &amp; availability
                </summary>
                <p>Newest matching rule applies. Dates include the last day shown.</p>
                {seasons.map((r) => (
                  <div key={r.id} className="border-t py-2">
                    <strong>{r.name}</strong> · {r.from} – {r.to}
                    <p>
                      {r.kind === 'Blocked'
                        ? 'Unavailable'
                        : r.unit +
                          ' · ' +
                          (r.kind === 'Reset'
                            ? 'Standard rate'
                            : r.kind === 'Fixed'
                              ? formatCurrency(r.amount)
                              : r.amount + '%')}{' '}
                      · {r.minimum}+ days
                    </p>
                    {!!r.weekdays.length && (
                      <p>
                        {r.weekdays
                          .map((d) => ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d])
                          .join(' · ')}
                      </p>
                    )}
                  </div>
                ))}
              </details>
            )}
            {!!listing?.securityDeposit && (
              <p className="mt-1 text-sm">
                Security deposit at pickup · {formatCurrency(listing.securityDeposit)}
              </p>
            )}
            {listing?.cancellation && <p className="text-sm">Cancellation · {listing.cancellation}</p>}
            <div className="my-4 grid grid-cols-2 gap-3">
              <label className="text-xs text-slate-700">
                Rental type
                <select
                  className="block w-full rounded-lg border p-2"
                  value={search.unit ?? ''}
                  onChange={(e) =>
                    updateSearch({ unit: (e.target.value || undefined) as typeof search.unit })
                  }
                >
                  <option value="">Automatic</option>
                  <option>Daily</option>
                  <option>Weekly</option>
                  {!!listing?.hourlyPrice && <option>Hourly</option>}
                  {!!listing?.monthlyPrice && <option>Monthly</option>}
                </select>
              </label>
              <label className="text-xs text-slate-700">
                Coupon
                <input
                  className="block w-full rounded-lg border p-2"
                  value={search.coupon ?? ''}
                  onChange={(e) => updateSearch({ coupon: e.target.value })}
                />
              </label>
              {(
                [
                  'pickupLocation',
                  'returnLocation',
                  'pickupDate',
                  'returnDate',
                  'pickupTime',
                  'returnTime',
                ] as const
              ).map((field) => (
                <label key={field} className="min-w-0 text-xs font-medium text-slate-700">
                  {field.startsWith('pickup') ? 'Pickup' : 'Return'}{' '}
                  {field.replace(/^(pickup|return)/, '').toLowerCase()}
                  <input
                    className="mt-1 block w-full min-w-0 rounded-lg border border-slate-200 p-2 text-sm"
                    type={field.endsWith('Date') ? 'date' : 'text'}
                    value={search[field]}
                    onChange={(e) => updateSearch({ [field]: e.target.value })}
                  />
                </label>
              ))}
            </div>
            {error ? (
              <p role="alert" className="text-sm text-red-700">
                {error}
              </p>
            ) : (
              <dl className="space-y-2 border-t pt-3 text-sm tabular-nums">
                <div className="flex justify-between">
                  <dt>{price.unit} rental</dt>
                  <dd>{formatCurrency(price.baseAmount)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt>Taxes &amp; fees</dt>
                  <dd>{formatCurrency(price.taxAmount)}</dd>
                </div>
                {price.discount > 0 && (
                  <div className="flex justify-between">
                    <dt>Discount</dt>
                    <dd>−{formatCurrency(price.discount)}</dd>
                  </div>
                )}
                <div className="flex justify-between font-bold">
                  <dt>Total before extras</dt>
                  <dd>{formatCurrency(price.totalAmount)}</dd>
                </div>
              </dl>
            )}
          </Card>

          {/* Rental Terms Trigger */}
          <button
            type="button"
            onClick={() => setTermsOpen(true)}
            className="flex w-full items-center justify-between rounded-2xl border border-[#E6ECF5] bg-white px-4 py-3.5 text-left transition-colors hover:bg-[#F8FAFC]"
          >
            <span className="text-sm font-semibold text-[#0F172A]">Rental Terms</span>
            <ChevronRight className="h-4 w-4 text-[#64748B]" />
          </button>

          <ShimmerButton size="lg" className="w-full" disabled={!!error} onClick={onBookNow}>
            Book Now
          </ShimmerButton>
        </div>
      </div>

      {/* Rental Terms Modal */}
      <Modal
        open={termsOpen}
        onClose={() => setTermsOpen(false)}
        title="Rental Terms & Conditions"
        subtitle={`${vehicle.name} · Miami Branch`}
      >
        <div className="space-y-3 text-xs leading-relaxed text-[#475569]">
          <p>
            <strong className="text-[#0F172A]">Minimum Rental Period:</strong> {minimum}{' '}
            {minimum === 1 ? 'day' : 'days'}. Weekly pricing applies from day seven. Early returns do not
            incur cancellation fees if notified 24 hours in advance.
          </p>
          <p>
            <strong className="text-[#0F172A]">Driver Requirements:</strong> Valid driver&apos;s license,
            government-issued ID, and major debit/credit card. Minimum renter age is 21.
          </p>
          <p>
            <strong className="text-[#0F172A]">Mileage &amp; Fuel Policy:</strong> Unlimited Florida mileage
            included. Return vehicle at the same fuel level recorded at pickup inspection.
          </p>
          <p>
            <strong className="text-[#0F172A]">Insurance Coverage:</strong> Standard liability is included.
            Optional Full Protection Coverage lowers collision deductible to $0.
          </p>
        </div>
        <Button className="mt-5 w-full" onClick={() => setTermsOpen(false)}>
          Got It
        </Button>
      </Modal>
    </div>
  );
}
