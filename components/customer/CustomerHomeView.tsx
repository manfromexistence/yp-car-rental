'use client';

import React from 'react';
import { Calendar, ChevronRight, MapPin, Plane, Car, Star, Heart } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { useIsMobile } from '@/hooks/use-mobile';
import { YpLogo } from '@/components/shell/YpLogo';
import { NotificationBellButton } from '@/components/shell/NotificationDrawer';
import { VehicleImage } from '@/components/shell/VehicleImage';
import { ShimmerButton } from '@/components/registries/ShimmerButton';
import { Card } from '@/components/ui/primitives';
import { cn, formatCurrency, formatDateShort } from '@/lib/utils';
import type { Vehicle } from '@/lib/types';

export function CustomerHomeView({
  preview = false,
  onSearch,
  onSelectVehicle,
  onOpenNotifications,
}: {
  preview?: boolean;
  onSearch: () => void;
  onSelectVehicle: (vehicle: Vehicle) => void;
  onOpenNotifications: () => void;
}) {
  const profile = useAppStore((s) => s.profile);
  const search = useAppStore((s) => s.searchCriteria);
  const updateSearch = useAppStore((s) => s.updateSearchCriteria);
  const vehicles = useAppStore((s) => s.vehicles);
  const favorites = useAppStore((s) => s.favorites);
  const toggleFavorite = useAppStore((s) => s.toggleFavorite);
  const isMobile = useIsMobile();
  const viewMode = useAppStore((s) => s.viewMode);
  const isDesktop = viewMode === 'desktop' && !isMobile;

  const firstName = profile.fullName.split(' ')[0] || 'Guest';
  const popularVehicles = vehicles.slice(0, isDesktop ? 6 : 4);

  return (
    <div className={cn('space-y-5 pb-6', isDesktop ? 'pt-0' : 'px-4 pt-3')}>
      {/* Top Header */}
      <div className="flex items-center justify-between gap-3">
        <YpLogo size="sm" />
        <NotificationBellButton role="customer" onOpen={onOpenNotifications} />
      </div>

      {/* Hero Greeting + Search Grid */}
      <div
        className={cn(
          'grid gap-5',
          viewMode === 'desktop' && 'lg:grid-cols-[1.05fr_1fr] lg:items-start'
        )}
      >
        <div className="space-y-4">
          <div>
            <h1 className="text-[26px] font-extrabold leading-tight tracking-tight text-[#0B1F4B]">
              {preview ? 'Welcome to YP' : `Hello, ${firstName}`}
            </h1>
            <p className="mt-1 text-sm text-[#64748B]">Find your perfect ride</p>
          </div>

          <Card className="p-4">
            {/* Mode Toggle */}
            <div className="mb-4 grid grid-cols-2 gap-1 rounded-xl bg-[#F1F5F9] p-1">
              <button
                type="button"
                onClick={() => updateSearch({ mode: 'rent' })}
                className={cn(
                  'inline-flex h-9 items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition-all',
                  search.mode === 'rent'
                    ? 'bg-[#1D5BFF] text-white shadow-sm'
                    : 'text-[#475569] hover:text-[#0F172A]'
                )}
              >
                <Car className="h-3.5 w-3.5" />
                Rent a Car
              </button>
              <button
                type="button"
                onClick={() =>
                  updateSearch({
                    mode: 'airport',
                    pickupLocation: 'Miami Intl Airport (MIA)',
                  })
                }
                className={cn(
                  'inline-flex h-9 items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition-all',
                  search.mode === 'airport'
                    ? 'bg-[#1D5BFF] text-white shadow-sm'
                    : 'text-[#475569] hover:text-[#0F172A]'
                )}
              >
                <Plane className="h-3.5 w-3.5" />
                Airport Pickup
              </button>
            </div>

            {/* Locations */}
            <div className="space-y-2.5">
              <label className="flex items-center justify-between gap-2 rounded-xl border border-[#E6ECF5] bg-[#F8FAFC] px-3 py-2.5 focus-within:border-[#1D5BFF]">
                <div className="flex min-w-0 flex-1 items-center gap-2.5">
                  <MapPin className="h-4 w-4 shrink-0 text-[#0B1F4B]" />
                  <div className="min-w-0 flex-1">
                    <span className="block text-[10px] font-medium text-[#64748B]">
                      Pickup Location
                    </span>
                    <input
                      type="text"
                      value={search.pickupLocation}
                      onChange={(e) => updateSearch({ pickupLocation: e.target.value })}
                      className="w-full bg-transparent text-xs font-semibold text-[#0F172A] outline-none"
                    />
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-[#94A3B8]" />
              </label>

              <label className="flex items-center justify-between gap-2 rounded-xl border border-[#E6ECF5] bg-[#F8FAFC] px-3 py-2.5 focus-within:border-[#1D5BFF]">
                <div className="flex min-w-0 flex-1 items-center gap-2.5">
                  <MapPin className="h-4 w-4 shrink-0 text-[#1D5BFF]" />
                  <div className="min-w-0 flex-1">
                    <span className="block text-[10px] font-medium text-[#64748B]">
                      Return Location
                    </span>
                    <input
                      type="text"
                      value={search.returnLocation}
                      onChange={(e) => updateSearch({ returnLocation: e.target.value })}
                      className="w-full bg-transparent text-xs font-semibold text-[#0F172A] outline-none"
                    />
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-[#94A3B8]" />
              </label>

              {/* Dates */}
              <div className="grid grid-cols-2 gap-2.5">
                <label className="flex items-center gap-2 rounded-xl border border-[#E6ECF5] bg-[#F8FAFC] px-2.5 py-2 focus-within:border-[#1D5BFF]">
                  <Calendar className="h-4 w-4 shrink-0 text-[#0B1F4B]" />
                  <div className="min-w-0 flex-1">
                    <span className="block text-[10px] font-medium text-[#64748B]">
                      Pickup Date
                    </span>
                    <input
                      type="date"
                      value={search.pickupDate}
                      onChange={(e) => updateSearch({ pickupDate: e.target.value })}
                      aria-label="Pickup Date"
                      className="w-full bg-transparent text-[11px] font-semibold text-[#0F172A] outline-none tabular-nums"
                    />
                  </div>
                </label>
                <label className="flex items-center gap-2 rounded-xl border border-[#E6ECF5] bg-[#F8FAFC] px-2.5 py-2 focus-within:border-[#1D5BFF]">
                  <Calendar className="h-4 w-4 shrink-0 text-[#0B1F4B]" />
                  <div className="min-w-0 flex-1">
                    <span className="block text-[10px] font-medium text-[#64748B]">
                      Return Date
                    </span>
                    <input
                      type="date"
                      value={search.returnDate}
                      onChange={(e) => updateSearch({ returnDate: e.target.value })}
                      aria-label="Return Date"
                      className="w-full bg-transparent text-[11px] font-semibold text-[#0F172A] outline-none tabular-nums"
                    />
                  </div>
                </label>
              </div>
            </div>

            <ShimmerButton size="lg" className="mt-4 w-full" onClick={onSearch}>
              Search Vehicles
            </ShimmerButton>
          </Card>
        </div>

        {/* Desktop Visual Hero */}
        {isDesktop && (
          <div className="relative overflow-hidden rounded-3xl bg-[#0B1F4B] text-white shadow-xl">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/splash-hero.jpg"
              alt="YP Auto Rental fleet in Miami"
              referrerPolicy="no-referrer"
              className="h-[340px] w-full object-cover object-center opacity-90"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B1F4B]/95 via-[#0B1F4B]/30 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-6">
              <p className="text-xs font-semibold text-[#F59E0B]">
                {search.pickupLocation} · {formatDateShort(search.pickupDate)}
              </p>
              <h2 className="mt-1 text-2xl font-bold leading-tight">
                {vehicles.filter((v) => v.status === 'Available').length} cars ready for instant pickup
              </h2>
              <p className="mt-1.5 text-sm text-slate-300">
                Transparent weekly pricing with zero hidden fees and 24/7 roadside assistance.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Popular Vehicles */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-[#0B1F4B]">Popular Vehicles</h2>
          <button
            type="button"
            onClick={onSearch}
            className="text-xs font-semibold text-[#1D5BFF] hover:text-[#1648D6]"
          >
            See All
          </button>
        </div>

        <div
          className={cn(
            'grid gap-3',
            viewMode === 'desktop' ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3' : 'grid-cols-2'
          )}
        >
          {popularVehicles.map((vehicle) => {
            const isFav = favorites.includes(vehicle.id);
            return (
              <Card
                key={vehicle.id}
                className="group overflow-hidden transition-shadow hover:shadow-md"
              >
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => onSelectVehicle(vehicle)}
                    className="block w-full text-left focus-visible:outline-none"
                    aria-label={`View ${vehicle.name} details`}
                  >
                    <VehicleImage
                      src={vehicle.imageUrl}
                      alt={vehicle.name}
                      category={vehicle.category}
                      className={cn('w-full', viewMode === 'desktop' ? 'h-44' : 'h-24')}
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleFavorite(vehicle.id)}
                    aria-label={
                      isFav
                        ? `Remove ${vehicle.name} from favorites`
                        : `Save ${vehicle.name} to favorites`
                    }
                    className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-[#64748B] shadow-sm transition-colors hover:text-[#EF4444]"
                  >
                    <Heart
                      className={cn(
                        'h-3.5 w-3.5',
                        isFav && 'fill-[#EF4444] text-[#EF4444]'
                      )}
                    />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectVehicle(vehicle)}
                  className="block w-full p-3 text-left"
                >
                  <p className={cn('font-bold text-[#0F172A] truncate', viewMode === 'desktop' ? 'text-sm' : 'text-[13px]')}>
                    {vehicle.name}
                  </p>
                  <div className="mt-0.5 flex items-center gap-1 text-[11px] text-[#64748B]">
                    <Star className="h-3 w-3 fill-[#F59E0B] text-[#F59E0B]" />
                    <span className="font-semibold text-[#0F172A] tabular-nums">
                      {vehicle.rating.toFixed(1)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{vehicle.seats} seats</span>
                  </div>
                  <p className="mt-1.5 text-sm font-bold text-[#0B1F4B] tabular-nums">
                    {formatCurrency(vehicle.weeklyPrice)}
                    <span className="text-[11px] font-medium text-[#64748B]"> /wk</span>
                  </p>
                </button>
              </Card>
            );
          })}
        </div>
      </section>
    </div>
  );
}
