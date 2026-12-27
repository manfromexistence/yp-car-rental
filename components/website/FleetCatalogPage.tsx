'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { ArrowRight, Fuel, Heart, Search, Star, Users } from 'lucide-react';
import { useCmsStore } from '@/store/cms-store';
import { useAppStore } from '@/store/useAppStore';
import { filterAndSortVehicles } from '@/lib/rental-logic';
import { SiteNavbar } from './SiteNavbar';
import { SiteFooter } from './SiteFooter';
import { VehicleImage } from '@/components/shell/VehicleImage';
import { SpotlightCard } from '@/components/motion/MotionPrimitives';
import { Button, Card, Input } from '@/components/ui/primitives';
import { cn, formatCurrency } from '@/lib/utils';
import type { VehicleCategory } from '@/lib/types';

const CATEGORIES: Array<'All' | VehicleCategory> = ['All', 'SUV', 'Sedan', 'Luxury', 'Truck'];

export function FleetCatalogPage() {
  const listings = useCmsStore(s => s.data.fleet.vehicles);
  const inventory = useAppStore(s => s.vehicles);
  const vehicles = useMemo(() => inventory.flatMap(vehicle => {
    const listing = listings.find(item => item.id === vehicle.id);
    if (listing?.visible === false) return [];
    return [{ ...vehicle, weeklyPrice: listing?.weeklyPrice ?? vehicle.weeklyPrice }];
  }), [listings, inventory]);
  const favorites = useAppStore((s) => s.favorites);
  const toggleFavorite = useAppStore((s) => s.toggleFavorite);

  const [category, setCategory] = useState<'All' | VehicleCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [maxPrice, setMaxPrice] = useState(850);
  const [minSeats, setMinSeats] = useState(2);
  const [transmission, setTransmission] = useState<'All' | 'Auto' | 'Manual'>('All');
  const [sortBy, setSortBy] = useState<'recommended' | 'price_asc' | 'price_desc' | 'rating_desc'>('recommended');

  const filtered = useMemo(
    () =>
      filterAndSortVehicles(vehicles, {
        category,
        searchQuery,
        maxWeeklyPrice: maxPrice,
        minSeats,
        transmission,
        sortBy,
      }),
    [vehicles, category, searchQuery, maxPrice, minSeats, transmission, sortBy]
  );

  return (
    <div className="min-h-screen bg-[#F5F7FB]">
      <SiteNavbar />

      <main className="mx-auto max-w-[1320px] px-6 py-12">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-[#0B1F4B] sm:text-4xl">
              Explore Our Fleet
            </h1>
            <p className="mt-2 text-sm text-[#64748B]">
              {filtered.length} vehicles ready in Miami, FL · Unlimited mileage &amp; 24/7 support
            </p>
          </div>
          <div className="relative w-full md:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[#94A3B8]" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search model or trim..."
              aria-label="Search fleet vehicles"
              className="pl-10"
            />
          </div>
        </div>

        {/* Filter Bar */}
        <Card className="mt-8 flex flex-wrap items-center justify-between gap-4 p-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={cn(
                  'relative rounded-xl px-4 py-2 text-xs font-bold transition-colors',
                  category === cat
                    ? 'text-white'
                    : 'text-[#475569] hover:bg-[#F1F5F9]'
                )}
              >
                {category === cat && (
                  <motion.span
                    layoutId="catalog-cat-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-[#1D5BFF]"
                  />
                )}
                <span className="relative z-10">{cat}</span>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs">
            <label className="flex items-center gap-2 font-semibold text-[#334155]">
              <span>Max {formatCurrency(maxPrice, false)}/wk</span>
              <input
                type="range"
                min={280}
                max={850}
                step={10}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-28 accent-[#1D5BFF]"
              />
            </label>

            <select
              value={transmission}
              onChange={(e) => setTransmission(e.target.value as typeof transmission)}
              aria-label="Filter by transmission"
              className="h-9 rounded-xl border border-[#E6ECF5] bg-white px-3 text-xs font-semibold outline-none"
            >
              <option value="All">Any Transmission</option>
              <option value="Auto">Automatic</option>
              <option value="Manual">Manual</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              aria-label="Sort vehicles"
              className="h-9 rounded-xl border border-[#E6ECF5] bg-white px-3 text-xs font-semibold outline-none"
            >
              <option value="recommended">Recommended</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating_desc">Highest Rated</option>
            </select>
          </div>
        </Card>

        {/* Grid */}
        {filtered.length === 0 ? (
          <Card className="mt-10 p-16 text-center">
            <p className="text-base font-bold text-[#0B1F4B]">No vehicles match your filters</p>
            <Button
              variant="secondary"
              size="sm"
              className="mt-4"
              onClick={() => {
                setCategory('All');
                setSearchQuery('');
                setMaxPrice(850);
                setMinSeats(2);
                setTransmission('All');
              }}
            >
              Reset All Filters
            </Button>
          </Card>
        ) : (
          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((v) => {
              const isFav = favorites.includes(v.id);
              return (
                <SpotlightCard key={v.id}>
                  <div className="flex h-full flex-col">
                    <div className="relative">
                      <Link href={`/fleet/${v.id}`} className="block">
                        <VehicleImage
                          src={v.imageUrl}
                          alt={v.name}
                          category={v.category}
                          className="h-52 w-full"
                        />
                      </Link>
                      <button
                        type="button"
                        onClick={() => toggleFavorite(v.id)}
                        aria-label={isFav ? `Remove ${v.name} from favorites` : `Save ${v.name} to favorites`}
                        className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-[#64748B] shadow-sm hover:text-[#EF4444]"
                      >
                        <Heart className={cn('h-4 w-4', isFav && 'fill-[#EF4444] text-[#EF4444]')} />
                      </button>
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <Link
                            href={`/fleet/${v.id}`}
                            className="text-lg font-bold text-[#0B1F4B] hover:text-[#1D5BFF]"
                          >
                            {v.name}
                          </Link>
                          <p className="text-xs text-[#64748B]">
                            {v.year} · {v.category} · {v.status}
                          </p>
                        </div>
                        <span className="inline-flex items-center gap-1 text-xs font-bold tabular-nums">
                          <Star className="h-3.5 w-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                          {v.rating.toFixed(1)}
                        </span>
                      </div>

                      <div className="mt-4 flex items-center gap-4 text-xs text-[#475569] tabular-nums">
                        <span className="inline-flex items-center gap-1">
                          <Users className="h-3.5 w-3.5 text-[#64748B]" /> {v.seats}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Fuel className="h-3.5 w-3.5 text-[#64748B]" /> {v.fuel}
                        </span>
                        <span>{v.mpg} MPG</span>
                      </div>

                      <div className="mt-5 flex items-center justify-between border-t border-[#E6ECF5] pt-4">
                        <p className="text-xl font-extrabold text-[#0B1F4B] tabular-nums">
                          {formatCurrency(listings.find(item => item.id === v.id)?.pricePerDay ?? v.weeklyPrice / 7)}
                          <span className="text-xs font-medium text-[#64748B]"> /day</span>
                        </p>
                        <Link
                          href={`/fleet/${v.id}`}
                          className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#1D5BFF] px-4 text-xs font-bold text-white hover:bg-[#1648D6]"
                        >
                          Details
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </SpotlightCard>
              );
            })}
          </div>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
