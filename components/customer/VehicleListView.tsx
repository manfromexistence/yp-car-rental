'use client';

import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowUpDown, Heart, SlidersHorizontal, Star } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { VehicleImage } from '@/components/shell/VehicleImage';
import { Button, Card, Modal } from '@/components/ui/primitives';
import { calculateDaysBetween, filterAndSortVehicles } from '@/lib/rental-logic';
import { cn, formatCurrency, formatDateCompact } from '@/lib/utils';
import type { Vehicle, VehicleCategory } from '@/lib/types';

const CATEGORIES: Array<'All' | VehicleCategory> = ['All', 'SUV', 'Sedan', 'Truck'];

export function VehicleListView({
  onBack,
  onSelectVehicle,
}: {
  onBack: () => void;
  onSelectVehicle: (vehicle: Vehicle) => void;
}) {
  const vehicles = useAppStore((s) => s.vehicles);
  const favorites = useAppStore((s) => s.favorites);
  const toggleFavorite = useAppStore((s) => s.toggleFavorite);
  const search = useAppStore((s) => s.searchCriteria);
  const viewMode = useAppStore((s) => s.viewMode);

  const [category, setCategory] = useState<'All' | VehicleCategory>('All');
  const [sortBy, setSortBy] = useState<'recommended' | 'price_asc' | 'price_desc' | 'rating_desc'>('recommended');
  const [maxPrice, setMaxPrice] = useState(800);
  const [minSeats, setMinSeats] = useState(2);
  const [transmission, setTransmission] = useState<'All' | 'Auto' | 'Manual'>('All');
  const [filterOpen, setFilterOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);

  const days = calculateDaysBetween(search.pickupDate, search.returnDate);

  const filtered = useMemo(
    () =>
      filterAndSortVehicles(vehicles, {
        category,
        maxWeeklyPrice: maxPrice,
        minSeats,
        transmission,
        sortBy,
      }),
    [vehicles, category, maxPrice, minSeats, transmission, sortBy]
  );

  return (
    <div className={cn('flex flex-1 flex-col', viewMode === 'desktop' ? 'space-y-5' : 'px-4 pt-3 pb-4')}>
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to search"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E6ECF5] bg-white text-[#0F172A] hover:bg-[#F5F7FB]"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-lg font-extrabold text-[#0B1F4B]">
            Available Vehicles
          </h1>
          <p className="truncate text-xs text-[#64748B] tabular-nums">
            {search.pickupLocation} · {formatDateCompact(search.pickupDate)} –{' '}
            {formatDateCompact(search.returnDate)} ({days} days)
          </p>
        </div>
      </div>

      {/* Category Chips */}
      <div className="mt-4 flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar" role="tablist">
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(cat)}
                className={cn(
                  'whitespace-nowrap shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition-all',
                  active
                    ? 'bg-[#1D5BFF] text-white shadow-sm'
                    : 'border border-[#E6ECF5] bg-white text-[#475569] hover:border-[#CBD5E1]'
                )}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="hidden items-center gap-2 md:flex">
          <Button variant="outline" size="sm" onClick={() => setFilterOpen(true)}>
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Filter
          </Button>
          <Button variant="outline" size="sm" onClick={() => setSortOpen(true)}>
            <ArrowUpDown className="h-3.5 w-3.5" />
            Sort
          </Button>
        </div>
      </div>

      {/* Vehicle List */}
      <div
        className={cn(
          'mt-4 grid flex-1 gap-3',
          viewMode === 'desktop' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'
        )}
      >
        {filtered.length === 0 ? (
          <Card className="col-span-full flex flex-col items-center justify-center p-10 text-center">
            <p className="text-sm font-bold text-[#0F172A]">No matching vehicles</p>
            <p className="mt-1 text-xs text-[#64748B]">
              Try adjusting your price cap or category filter.
            </p>
            <Button
              variant="secondary"
              size="sm"
              className="mt-4"
              onClick={() => {
                setCategory('All');
                setMaxPrice(800);
                setMinSeats(2);
                setTransmission('All');
              }}
            >
              Reset Filters
            </Button>
          </Card>
        ) : (
          filtered.map((vehicle) => {
            const isFav = favorites.includes(vehicle.id);
            return (
              <Card
                key={vehicle.id}
                className={cn(
                  'overflow-hidden transition-all hover:shadow-md',
                  viewMode === 'desktop' ? 'flex flex-col' : 'flex flex-row items-center gap-3 p-2.5'
                )}
              >
                <button
                  type="button"
                  onClick={() => onSelectVehicle(vehicle)}
                  aria-label={`View ${vehicle.name}`}
                  className={cn(
                    'shrink-0 overflow-hidden bg-[#F1F5F9]',
                    viewMode === 'desktop' ? 'h-44 w-full' : 'h-24 w-32 rounded-xl'
                  )}
                >
                  <VehicleImage
                    src={vehicle.imageUrl}
                    alt={vehicle.name}
                    category={vehicle.category}
                    className="h-full w-full"
                  />
                </button>

                <div
                  className={cn(
                    'flex min-w-0 flex-1 flex-col justify-between',
                    viewMode === 'desktop' && 'p-4'
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectVehicle(vehicle)}
                      className="min-w-0 flex-1 text-left"
                    >
                      <h2 className="truncate text-[15px] font-bold text-[#0F172A]">
                        {vehicle.name}
                      </h2>
                      <p className="text-xs text-[#64748B]">{vehicle.subtitle}</p>
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleFavorite(vehicle.id)}
                      aria-label={
                        isFav
                          ? `Remove ${vehicle.name} from favorites`
                          : `Save ${vehicle.name} to favorites`
                      }
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#64748B] hover:bg-[#F5F7FB] hover:text-[#EF4444]"
                    >
                      <Heart
                        className={cn('h-4 w-4', isFav && 'fill-[#EF4444] text-[#EF4444]')}
                      />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectVehicle(vehicle)}
                    className="mt-2 block w-full text-left"
                  >
                    <div className="flex items-center gap-1.5 text-xs text-[#64748B]">
                      <Star className="h-3.5 w-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                      <span className="font-bold text-[#0F172A] tabular-nums">
                        {vehicle.rating.toFixed(1)}
                      </span>
                      <span className="tabular-nums">({vehicle.reviews})</span>
                      <span aria-hidden="true">·</span>
                      <span>{vehicle.category}</span>
                    </div>
                    <div className="mt-1.5 flex items-baseline justify-between gap-2">
                      <p className="text-sm font-extrabold text-[#0B1F4B] tabular-nums">
                        {formatCurrency(vehicle.weeklyPrice)}
                        <span className="text-xs font-medium text-[#64748B]"> / week</span>
                      </p>
                      <span
                        className={cn(
                          'text-[11px] font-semibold',
                          vehicle.status === 'Available'
                            ? 'text-[#10B981]'
                            : vehicle.status === 'Maintenance'
                            ? 'text-[#EF4444]'
                            : 'text-[#64748B]'
                        )}
                      >
                        {vehicle.status}
                      </span>
                    </div>
                  </button>
                </div>
              </Card>
            );
          })
        )}
      </div>

      {/* Mobile Bottom Filter / Sort Bar */}
      <div className="mt-4 grid grid-cols-2 gap-2.5 md:hidden">
        <Button variant="outline" onClick={() => setFilterOpen(true)}>
          <SlidersHorizontal className="h-4 w-4" />
          Filter
        </Button>
        <Button variant="outline" onClick={() => setSortOpen(true)}>
          <ArrowUpDown className="h-4 w-4" />
          Sort
        </Button>
      </div>

      {/* Filter Drawer Modal */}
      <Modal
        open={filterOpen}
        onClose={() => setFilterOpen(false)}
        title="Filter Vehicles"
        subtitle={`${filtered.length} vehicles match your filters`}
      >
        <div className="space-y-5">
          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-[#0F172A]">
              <span>Max Weekly Price</span>
              <span className="tabular-nums text-[#1D5BFF]">{formatCurrency(maxPrice, false)}</span>
            </div>
            <input
              type="range"
              min={250}
              max={800}
              step={10}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              aria-label="Maximum weekly price"
              className="mt-2 h-2 w-full cursor-pointer accent-[#1D5BFF]"
            />
          </div>

          <div>
            <span className="block text-xs font-semibold text-[#0F172A]">Minimum Seats</span>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {[2, 5, 7].map((seats) => (
                <button
                  key={seats}
                  type="button"
                  onClick={() => setMinSeats(seats)}
                  className={cn(
                    'h-10 rounded-xl border text-xs font-semibold transition-colors',
                    minSeats === seats
                      ? 'border-[#1D5BFF] bg-[#EBF1FF] text-[#1D5BFF]'
                      : 'border-[#E6ECF5] bg-white text-[#475569]'
                  )}
                >
                  {seats}+ Seats
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold text-[#0F172A]">Transmission</span>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {(['All', 'Auto', 'Manual'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTransmission(t)}
                  className={cn(
                    'h-10 rounded-xl border text-xs font-semibold transition-colors',
                    transmission === t
                      ? 'border-[#1D5BFF] bg-[#EBF1FF] text-[#1D5BFF]'
                      : 'border-[#E6ECF5] bg-white text-[#475569]'
                  )}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-2">
            <Button
              variant="outline"
              onClick={() => {
                setMaxPrice(800);
                setMinSeats(2);
                setTransmission('All');
                setCategory('All');
              }}
            >
              Reset
            </Button>
            <Button onClick={() => setFilterOpen(false)}>Apply Filters</Button>
          </div>
        </div>
      </Modal>

      {/* Sort Modal */}
      <Modal open={sortOpen} onClose={() => setSortOpen(false)} title="Sort Vehicles">
        <div className="space-y-2">
          {[
            { id: 'recommended', label: 'Recommended' },
            { id: 'price_asc', label: 'Price: Low to High' },
            { id: 'price_desc', label: 'Price: High to Low' },
            { id: 'rating_desc', label: 'Highest Rated' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                setSortBy(opt.id as typeof sortBy);
                setSortOpen(false);
              }}
              className={cn(
                'flex w-full items-center justify-between rounded-xl border px-4 py-3 text-sm font-semibold transition-colors',
                sortBy === opt.id
                  ? 'border-[#1D5BFF] bg-[#EBF1FF] text-[#1D5BFF]'
                  : 'border-[#E6ECF5] bg-white text-[#0F172A] hover:bg-[#F5F7FB]'
              )}
            >
              {opt.label}
              <span
                className={cn(
                  'h-4 w-4 rounded-full border-2',
                  sortBy === opt.id ? 'border-[#1D5BFF] bg-[#1D5BFF]' : 'border-[#CBD5E1]'
                )}
              />
            </button>
          ))}
        </div>
      </Modal>
    </div>
  );
}
