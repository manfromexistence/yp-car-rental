'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowRight,
  Calendar,
  Car,
  ChevronDown,
  Clock,
  FileSignature,
  Fuel,
  Heart,
  MapPin,
  Plane,
  Radar,
  ShieldCheck,
  Smartphone,
  Star,
  Users,
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { SiteNavbar } from './SiteNavbar';
import { SiteFooter } from './SiteFooter';
import { VehicleImage } from '@/components/shell/VehicleImage';
import {
  BlurText,
  InfiniteMarquee,
  NumberTicker,
  SpotlightCard,
} from '@/components/motion/MotionPrimitives';
import { AuroraBackground } from '@/components/registries/AuroraBackground';
import { BorderBeam } from '@/components/registries/BorderBeam';
import { ShimmerButton } from '@/components/registries/ShimmerButton';
import { CardBody, CardContainer } from '@/components/registries/Card3D';
import { BentoGrid, BentoGridItem } from '@/components/registries/BentoGrid';
import { cn, formatCurrency } from '@/lib/utils';
import type { VehicleCategory } from '@/lib/types';

const BRANDS = [
  'NISSAN',
  'JEEP',
  'HYUNDAI',
  'BMW',
  'TOYOTA',
  'FORD',
  'MERCEDES-BENZ',
];

const CATEGORIES: Array<'All' | VehicleCategory> = [
  'All',
  'SUV',
  'Sedan',
  'Luxury',
  'Truck',
];

const REVIEWS = [
  {
    name: 'Elena Morales',
    role: 'Architect · Brickell',
    quote: 'Curbside pickup at MIA took under four minutes. The Jeep Grand Cherokee was spotless and priced honestly.',
    rating: 5,
  },
  {
    name: 'Devon Brooks',
    role: 'Producer · Coral Gables',
    quote: 'Signed the contract digitally on my phone, scanned the QR code, and drove off straight to South Beach.',
    rating: 5,
  },
  {
    name: 'Priya Nair',
    role: 'Product Lead · Wynwood',
    quote: 'Zero surprise fees on the final invoice. Switching between weekly extensions inside the app was effortless.',
    rating: 5,
  },
  {
    name: 'Daniel Ortiz',
    role: 'Consultant · Downtown Miami',
    quote: 'Booked the Mercedes-Benz E-Class for a client week. Best studio-maintained fleet in South Florida.',
    rating: 5,
  },
];

const FAQS = [
  {
    q: 'What do I need to pick up my vehicle?',
    a: 'Bring a valid driver’s license, a matching payment card, and your digital booking QR pass. License verification takes under 60 seconds in the app.',
  },
  {
    q: 'Is airport curbside pickup available at MIA?',
    a: 'Yes. Select Airport Pickup when booking and our dispatch team meets you directly outside Miami International Airport arrivals 24/7.',
  },
  {
    q: 'Are taxes, mileage, and insurance transparent?',
    a: 'Every quote breaks down the base weekly rate, optional protection add-ons, and taxes upfront. Unlimited Florida mileage is included on every rental.',
  },
  {
    q: 'Can I extend or cancel my reservation online?',
    a: 'Yes. Manage extensions, cancellations, and calendar reminders directly from your Customer portal with no penalty up to 24 hours before pickup.',
  },
];

export function MarketingHome() {
  const router = useRouter();
  const vehicles = useAppStore((s) => s.vehicles);
  const favorites = useAppStore((s) => s.favorites);
  const toggleFavorite = useAppStore((s) => s.toggleFavorite);
  const search = useAppStore((s) => s.searchCriteria);
  const updateSearch = useAppStore((s) => s.updateSearchCriteria);

  const [category, setCategory] = useState<'All' | VehicleCategory>('All');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const featured = useMemo(() => {
    const list =
      category === 'All'
        ? vehicles
        : vehicles.filter((v) => v.category === category);
    return list.slice(0, 6);
  }, [vehicles, category]);

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.push('/fleet');
  };

  return (
    <div className="min-h-screen bg-[#F5F7FB] text-[#0F172A]">
      <SiteNavbar transparent />

      {/* 1. CINEMATIC HERO WITH AURORA BACKGROUND */}
      <section className="relative -mt-16 overflow-hidden bg-[#071533] pt-16 text-white">
        <div className="absolute inset-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/splash-hero.jpg"
            alt="YP Auto Rental executive vehicle overlooking the skyline"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-center opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#071533]/96 via-[#0B1F4B]/82 to-[#0B1F4B]/50" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#071533] via-transparent to-[#071533]/45" />
          <AuroraBackground intensity="vivid" />
        </div>

        <div className="relative z-10 mx-auto grid max-w-[1320px] items-center gap-12 px-6 py-20 lg:grid-cols-[1.15fr_0.85fr] lg:py-28">
          <div className="max-w-2xl">
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="text-xs font-bold uppercase tracking-[0.14em] text-[#F59E0B]"
            >
              One App. Three Roles. Complete Car Rental Management.
            </motion.p>

            <h1 className="mt-4 text-4xl font-extrabold leading-[1.08] tracking-tight text-balance sm:text-5xl lg:text-[58px]">
              <BlurText text="Drive Miami without the counter wait." />
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.25 }}
              className="mt-5 max-w-xl text-base leading-relaxed text-slate-200 sm:text-lg"
            >
              Studio-maintained sedans, SUVs, trucks, and executive luxury cars. Instant digital contracts, live GPS support, and transparent weekly pricing.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.35 }}
              className="mt-8 flex flex-wrap items-center gap-6 text-sm text-slate-200"
            >
              <span className="inline-flex items-center gap-2">
                <Star className="h-4 w-4 fill-[#F59E0B] text-[#F59E0B]" />
                4.9 average rating
              </span>
              <span aria-hidden="true" className="text-slate-500">·</span>
              <span>Free 24h cancellation</span>
              <span aria-hidden="true" className="text-slate-500">·</span>
              <span>Unlimited Florida miles</span>
            </motion.div>
          </div>

          {/* Floating Glassmorphic Quick Booking Widget with Magic UI BorderBeam */}
          <motion.form
            onSubmit={handleQuickSearch}
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative overflow-hidden rounded-3xl border border-white/20 bg-white/96 p-6 text-[#0F172A] shadow-[0_24px_80px_rgba(4,10,28,0.5)] backdrop-blur-xl"
          >
            <BorderBeam durationSec={8} borderWidth={2} roundedClass="rounded-3xl" />
            <div className="mb-5 grid grid-cols-2 gap-1 rounded-xl bg-[#F1F5F9] p-1">
              <button
                type="button"
                onClick={() => updateSearch({ mode: 'rent' })}
                className={cn(
                  'inline-flex h-10 items-center justify-center gap-1.5 rounded-lg text-xs font-bold transition-all',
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
                  'inline-flex h-10 items-center justify-center gap-1.5 rounded-lg text-xs font-bold transition-all',
                  search.mode === 'airport'
                    ? 'bg-[#1D5BFF] text-white shadow-sm'
                    : 'text-[#475569] hover:text-[#0F172A]'
                )}
              >
                <Plane className="h-3.5 w-3.5" />
                Airport Pickup
              </button>
            </div>

            <div className="space-y-3">
              <label className="block rounded-xl border border-[#E6ECF5] bg-[#F8FAFC] px-3.5 py-2.5 focus-within:border-[#1D5BFF]">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                  Pickup Location
                </span>
                <div className="mt-1 flex items-center gap-2">
                  <MapPin className="h-4 w-4 shrink-0 text-[#0B1F4B]" />
                  <input
                    type="text"
                    value={search.pickupLocation}
                    onChange={(e) => updateSearch({ pickupLocation: e.target.value })}
                    className="w-full bg-transparent text-sm font-semibold text-[#0F172A] outline-none"
                  />
                </div>
              </label>

              <label className="block rounded-xl border border-[#E6ECF5] bg-[#F8FAFC] px-3.5 py-2.5 focus-within:border-[#1D5BFF]">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                  Return Location
                </span>
                <div className="mt-1 flex items-center gap-2">
                  <MapPin className="h-4 w-4 shrink-0 text-[#1D5BFF]" />
                  <input
                    type="text"
                    value={search.returnLocation}
                    onChange={(e) => updateSearch({ returnLocation: e.target.value })}
                    className="w-full bg-transparent text-sm font-semibold text-[#0F172A] outline-none"
                  />
                </div>
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="block rounded-xl border border-[#E6ECF5] bg-[#F8FAFC] px-3 py-2.5 focus-within:border-[#1D5BFF]">
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                    Pickup Date
                  </span>
                  <div className="mt-1 flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 shrink-0 text-[#0B1F4B]" />
                    <input
                      type="date"
                      value={search.pickupDate}
                      onChange={(e) => updateSearch({ pickupDate: e.target.value })}
                      className="w-full bg-transparent text-xs font-semibold text-[#0F172A] outline-none tabular-nums"
                    />
                  </div>
                </label>
                <label className="block rounded-xl border border-[#E6ECF5] bg-[#F8FAFC] px-3 py-2.5 focus-within:border-[#1D5BFF]">
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                    Return Date
                  </span>
                  <div className="mt-1 flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 shrink-0 text-[#0B1F4B]" />
                    <input
                      type="date"
                      value={search.returnDate}
                      onChange={(e) => updateSearch({ returnDate: e.target.value })}
                      className="w-full bg-transparent text-xs font-semibold text-[#0F172A] outline-none tabular-nums"
                    />
                  </div>
                </label>
              </div>
            </div>

            <ShimmerButton type="submit" size="lg" className="mt-5 w-full">
              Search Vehicles
              <ArrowRight className="h-4 w-4" />
            </ShimmerButton>
            <p className="mt-3 text-center text-[11px] text-[#64748B]">
              {vehicles.filter((v) => v.status === 'Available').length} vehicles available right now · Instant confirmation
            </p>
          </motion.form>
        </div>
      </section>

      {/* 2. BRAND MARQUEE */}
      <section className="border-b border-[#E6ECF5] bg-white py-6">
        <InfiniteMarquee durationSec={28}>
          {BRANDS.map((brand) => (
            <span
              key={brand}
              className="whitespace-nowrap px-4 text-sm font-extrabold tracking-[0.22em] text-[#94A3B8]"
            >
              {brand}
            </span>
          ))}
        </InfiniteMarquee>
      </section>

      {/* 3. FEATURED FLEET SHOWCASE WITH layoutId PILL */}
      <section className="mx-auto max-w-[1320px] px-6 py-20">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight text-[#0B1F4B] sm:text-4xl">
              Featured Fleet
            </h2>
            <p className="mt-2 max-w-lg text-sm text-[#64748B] sm:text-base">
              Every car is freshly inspected, photographed in our Miami hub, and ready for immediate departure.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter fleet by category"
            className="inline-flex flex-wrap items-center gap-1 rounded-2xl border border-[#E6ECF5] bg-white p-1.5 shadow-xs"
          >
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
                    'relative whitespace-nowrap rounded-xl px-4 py-2 text-xs font-bold transition-colors',
                    active ? 'text-white' : 'text-[#475569] hover:text-[#0B1F4B]'
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="featured-fleet-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-xl bg-[#1D5BFF]"
                    />
                  )}
                  <span className="relative z-10">{cat}</span>
                </button>
              );
            })}
          </div>
        </div>

        <motion.div layout className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {featured.map((vehicle) => {
              const isFav = favorites.includes(vehicle.id);
              const isLuxury = vehicle.category === 'Luxury' || vehicle.id === 'veh-bmw';
              const isFlagship = vehicle.id === 'veh-eclass' || vehicle.id === 'veh-bmw';
              return (
                <motion.div
                  key={vehicle.id}
                  layout
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                >
                  <CardContainer enabled={isLuxury} maxTilt={5}>
                    <CardBody>
                      <SpotlightCard
                        className={cn(
                          'h-full',
                          isFlagship && 'border-[#BFDBFE] shadow-[0_10px_34px_rgba(29,91,255,0.09)]'
                        )}
                      >
                        {isFlagship && (
                          <BorderBeam
                            durationSec={10}
                            borderWidth={1.5}
                            roundedClass="rounded-2xl"
                            colorFrom="#1D5BFF"
                            colorVia="#38BDF8"
                          />
                        )}
                        <div className="flex h-full flex-col">
                          <div className="relative">
                            <Link href={`/fleet/${vehicle.id}`} className="block">
                              <VehicleImage
                                src={vehicle.imageUrl}
                                alt={vehicle.name}
                                category={vehicle.category}
                                className="h-52 w-full"
                                imgClassName="transition-transform duration-500 group-hover:scale-[1.03]"
                              />
                            </Link>
                            <button
                              type="button"
                              onClick={() => toggleFavorite(vehicle.id)}
                              aria-label={isFav ? `Remove ${vehicle.name} from favorites` : `Save ${vehicle.name} to favorites`}
                              className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-[#64748B] shadow-sm transition-colors hover:text-[#EF4444]"
                            >
                              <Heart className={cn('h-4 w-4', isFav && 'fill-[#EF4444] text-[#EF4444]')} />
                            </button>
                          </div>

                          <div className="flex flex-1 flex-col p-5">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <Link
                                  href={`/fleet/${vehicle.id}`}
                                  className="text-lg font-bold text-[#0B1F4B] hover:text-[#1D5BFF] transition-colors"
                                >
                                  {vehicle.name}
                                </Link>
                                <p className="text-xs text-[#64748B]">
                                  {vehicle.year} · {vehicle.category} · {vehicle.subtitle}
                                </p>
                              </div>
                              <span className="inline-flex items-center gap-1 text-xs font-bold text-[#0F172A] tabular-nums">
                                <Star className="h-3.5 w-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                                {vehicle.rating.toFixed(1)}
                              </span>
                            </div>

                            <div className="mt-4 flex items-center gap-4 text-xs text-[#475569] tabular-nums">
                              <span className="inline-flex items-center gap-1.5">
                                <Users className="h-3.5 w-3.5 text-[#64748B]" />
                                {vehicle.seats} seats
                              </span>
                              <span className="inline-flex items-center gap-1.5">
                                <Fuel className="h-3.5 w-3.5 text-[#64748B]" />
                                {vehicle.fuel}
                              </span>
                              <span>{vehicle.mpg} MPG</span>
                            </div>

                            <div className="mt-auto flex items-center justify-between border-t border-[#E6ECF5] pt-4 mt-5">
                              <div>
                                <p className="text-xl font-extrabold text-[#0B1F4B] tabular-nums">
                                  {formatCurrency(vehicle.weeklyPrice)}
                                </p>
                                <p className="text-[11px] text-[#64748B]">per week · 7-day min</p>
                              </div>
                              <Link
                                href={`/fleet/${vehicle.id}`}
                                className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#1D5BFF] px-4 text-xs font-bold text-white shadow-sm shadow-[#1D5BFF]/20 transition-all hover:bg-[#1648D6]"
                              >
                                Book Now
                                <ArrowRight className="h-3.5 w-3.5" />
                              </Link>
                            </div>
                          </div>
                        </div>
                      </SpotlightCard>
                    </CardBody>
                  </CardContainer>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>

        <div className="mt-10 text-center">
          <Link
            href="/fleet"
            className="inline-flex h-11 items-center gap-2 rounded-xl border border-[#E6ECF5] bg-white px-6 text-sm font-semibold text-[#0B1F4B] transition-colors hover:bg-[#F1F5F9]"
          >
            Browse Complete Fleet ({vehicles.length} Vehicles)
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* 4. ASYMMETRIC BENTO GRID */}
      <section className="border-y border-[#E6ECF5] bg-white py-20">
        <div className="mx-auto max-w-[1320px] px-6">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-extrabold tracking-tight text-[#0B1F4B] sm:text-4xl">
              Why drivers choose YP Auto Rental
            </h2>
            <p className="mt-2 text-sm text-[#64748B] sm:text-base">
              Built as one unified platform connecting renters, field staff, and fleet managers in real time.
            </p>
          </div>

          <BentoGrid className="mt-10">
            <BentoGridItem
              dark
              className="md:col-span-2"
              title="24/7 Airport Curbside Pickup"
              description="Skip the shuttle bus and rental desk queues at Miami International Airport. Our dispatch team tracks your arrival and meets you curbside with your freshly inspected vehicle ready to drive."
              header={
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/12 bg-white/8 p-4 backdrop-blur-sm">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F59E0B]/20 text-[#F59E0B]">
                      <Plane className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white">MIA Arrivals Curbside · Gate E</p>
                      <p className="text-[11px] text-slate-300">Flight-delay protected dispatch</p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-2 rounded-xl bg-[#10B981]/20 px-3 py-1.5 text-[11px] font-bold text-[#6EE7B7] tabular-nums">
                    <span className="relative flex h-2 w-2">
                      <span className="absolute inline-flex h-full w-full rounded-full bg-[#10B981] animate-[yp-pulse-ring_1.8s_ease-out_infinite]" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-[#10B981]" />
                    </span>
                    4-min avg handover
                  </span>
                </div>
              }
            />

            <BentoGridItem
              delay={0.08}
              icon={<ShieldCheck className="h-6 w-6 text-[#10B981]" />}
              title="Zero Hidden Fees"
              description="Base weekly rate, protection add-ons, and taxes itemized cleanly before you ever press Pay Now."
              header={
                <div className="space-y-1.5 rounded-xl border border-[#E6ECF5] bg-[#F8FAFC] p-3 text-xs tabular-nums">
                  <div className="flex justify-between text-[#475569]">
                    <span>Weekly rate (7d)</span>
                    <span className="font-semibold text-[#0F172A]">$309.68</span>
                  </div>
                  <div className="flex justify-between text-[#475569]">
                    <span>Taxes &amp; fees</span>
                    <span className="font-semibold text-[#0F172A]">$46.45</span>
                  </div>
                  <div className="flex justify-between border-t border-[#E6ECF5] pt-1.5 font-extrabold text-[#0B1F4B]">
                    <span>Total due</span>
                    <span className="text-[#10B981]">$356.13</span>
                  </div>
                </div>
              }
            />

            <BentoGridItem
              delay={0.12}
              icon={<Radar className="h-6 w-6 text-[#1D5BFF]" />}
              title="Live GPS Fleet Safety"
              description="24/7 roadside assistance backed by real-time route telemetry across all active rentals."
              header={
                <div className="relative flex h-24 items-center justify-center overflow-hidden rounded-xl border border-[#DBEAFE] bg-gradient-to-br from-[#EFF6FF] to-[#E0F2FE]">
                  <div className="absolute inset-0 opacity-35 [background-image:radial-gradient(#1D5BFF_1px,transparent_1px)] [background-size:16px_16px]" />
                  <div className="relative flex items-center gap-2 rounded-xl border border-white bg-white/95 px-3 py-1.5 shadow-sm">
                    <span className="relative flex h-2.5 w-2.5">
                      <span className="absolute inline-flex h-full w-full rounded-full bg-[#1D5BFF] animate-[yp-pulse-ring_1.8s_ease-out_infinite]" />
                      <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#1D5BFF]" />
                    </span>
                    <span className="text-[11px] font-bold text-[#0B1F4B] tabular-nums">
                      38 active · Live
                    </span>
                  </div>
                </div>
              }
            />

            <BentoGridItem
              delay={0.16}
              icon={<FileSignature className="h-6 w-6 text-[#4F46E5]" />}
              title="Instant Digital Contracts"
              description="Sign agreements directly on touch screen with zero paper forms and automatic receipt export."
              header={
                <div className="flex h-24 flex-col justify-between rounded-xl border border-[#E6ECF5] bg-[#F8FAFC] p-3">
                  <div className="flex items-center justify-between text-[10px] font-bold text-[#64748B]">
                    <span>AGREEMENT #YP-4278</span>
                    <span className="text-[#10B981]">Signed</span>
                  </div>
                  <div className="h-8 rounded-lg border border-dashed border-[#CBD5E1] bg-white px-3 flex items-center">
                    <span className="font-serif italic text-base text-[#0B1F4B]/80 tracking-wide">
                      Tahajjud M.
                    </span>
                  </div>
                </div>
              }
            />

            <BentoGridItem
              delay={0.2}
              icon={<Clock className="h-6 w-6 text-[#F59E0B]" />}
              title="60-Second Mobile Check-In"
              description="Verify your license once, upload walkaround photos, and export your booking straight to your calendar."
              header={
                <div className="flex h-24 items-center justify-center rounded-xl border border-[#FDE68A] bg-gradient-to-br from-[#FFFBEB] to-[#FEF3C7] px-4">
                  <div className="flex w-full items-center gap-3 rounded-xl bg-white p-2.5 shadow-sm">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#1D5BFF] text-xs font-extrabold text-white tabular-nums">
                      60s
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold text-[#0B1F4B]">Express QR Pass</p>
                      <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[#E6ECF5]">
                        <div className="h-full w-4/5 rounded-full bg-[#10B981]" />
                      </div>
                    </div>
                  </div>
                </div>
              }
            />
          </BentoGrid>
        </div>
      </section>

      {/* 5. HOW IT WORKS (3-STEP TIMELINE) */}
      <section className="mx-auto max-w-[1320px] px-6 py-20">
        <div className="text-center max-w-xl mx-auto">
          <h2 className="text-3xl font-extrabold tracking-tight text-[#0B1F4B] sm:text-4xl">
            How it works
          </h2>
          <p className="mt-2 text-sm text-[#64748B] sm:text-base">
            From selecting your ride to hitting Ocean Drive in three streamlined steps.
          </p>
        </div>

        <div className="relative mt-14 grid gap-8 md:grid-cols-3">
          <div
            aria-hidden="true"
            className="absolute left-[16%] right-[16%] top-7 hidden h-0.5 bg-gradient-to-r from-[#1D5BFF]/20 via-[#1D5BFF] to-[#10B981]/60 md:block"
          />
          {[
            {
              step: '01',
              title: 'Pick Your Ride',
              desc: 'Filter studio-photographed SUVs, sedans, luxury cars, and trucks with transparent weekly rates.',
            },
            {
              step: '02',
              title: 'Verify License in 60s',
              desc: 'Upload your driver’s license securely, sign the digital contract, and choose your payment method.',
            },
            {
              step: '03',
              title: 'Unlock & Drive',
              desc: 'Scan your QR pass at Miami Airport or city hub, complete a quick check, and drive off.',
            },
          ].map((item, idx) => (
            <motion.div
              key={item.step}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.4, delay: idx * 0.1 }}
              className="relative flex flex-col items-center text-center"
            >
              <div className="relative z-10 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#1D5BFF] font-mono text-base font-extrabold text-white shadow-lg shadow-[#1D5BFF]/25">
                {item.step}
              </div>
              <h3 className="mt-5 text-lg font-extrabold text-[#0B1F4B]">{item.title}</h3>
              <p className="mt-2 max-w-xs text-sm leading-relaxed text-[#64748B]">{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 6. STATS BAND + REVIEWS MARQUEE */}
      <section className="bg-[#0B1F4B] py-20 text-white">
        <div className="mx-auto max-w-[1320px] px-6">
          <div className="grid grid-cols-2 gap-8 border-b border-white/10 pb-14 lg:grid-cols-4">
            <div>
              <p className="text-4xl font-extrabold text-white">
                <NumberTicker value={10000} suffix="+" />
              </p>
              <p className="mt-1 text-sm text-slate-300">Completed rentals</p>
            </div>
            <div>
              <p className="text-4xl font-extrabold text-[#F59E0B]">
                <NumberTicker value={4.9} decimals={1} suffix="★" />
              </p>
              <p className="mt-1 text-sm text-slate-300">Average customer rating</p>
            </div>
            <div>
              <p className="text-4xl font-extrabold text-white">24/7</p>
              <p className="mt-1 text-sm text-slate-300">Curbside &amp; roadside support</p>
            </div>
            <div>
              <p className="text-4xl font-extrabold text-white">
                <NumberTicker value={12} suffix="+" />
              </p>
              <p className="mt-1 text-sm text-slate-300">Miami &amp; Florida hubs</p>
            </div>
          </div>

          <div className="mt-14">
            <h2 className="mb-8 text-2xl font-extrabold">Trusted by Miami drivers</h2>
            <InfiniteMarquee durationSec={38}>
              {REVIEWS.map((rev) => (
                <div
                  key={rev.name}
                  className="w-[340px] shrink-0 rounded-2xl border border-white/12 bg-white/6 p-6 backdrop-blur-sm"
                >
                  <div className="flex items-center gap-1 text-[#F59E0B]">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-current" />
                    ))}
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-slate-200">
                    &ldquo;{rev.quote}&rdquo;
                  </p>
                  <p className="mt-4 text-xs font-bold text-white">{rev.name}</p>
                  <p className="text-[11px] text-slate-400">{rev.role}</p>
                </div>
              ))}
            </InfiniteMarquee>
          </div>
        </div>
      </section>

      {/* 7. FAQ ACCORDION + APP DOWNLOAD BANNER */}
      <section className="mx-auto max-w-[1320px] px-6 py-20">
        <div className="grid gap-12 lg:grid-cols-[1fr_1fr] lg:items-start">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight text-[#0B1F4B]">
              Frequently asked questions
            </h2>
            <div className="mt-6 divide-y divide-[#E6ECF5] rounded-2xl border border-[#E6ECF5] bg-white">
              {FAQS.map((faq, idx) => {
                const open = openFaq === idx;
                return (
                  <div key={faq.q}>
                    <button
                      type="button"
                      onClick={() => setOpenFaq(open ? null : idx)}
                      aria-expanded={open}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold text-[#0B1F4B]"
                    >
                      <span>{faq.q}</span>
                      <ChevronDown
                        className={cn(
                          'h-4 w-4 shrink-0 text-[#64748B] transition-transform duration-200',
                          open && 'rotate-180 text-[#1D5BFF]'
                        )}
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {open && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <p className="px-5 pb-4 text-sm leading-relaxed text-[#64748B]">
                            {faq.a}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0B1F4B] via-[#122D69] to-[#1D5BFF] p-8 text-white shadow-xl">
            <AuroraBackground intensity="subtle" />
            <div className="relative z-10">
              <Smartphone className="h-9 w-9 text-[#F59E0B]" />
              <h2 className="mt-5 text-3xl font-extrabold leading-tight">
                Take YP Auto Rental in your pocket
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-200">
                Launch the mobile app view right in your browser or package directly to iOS &amp; Android via Tauri v2.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <ShimmerButton
                  variant="white"
                  size="md"
                  onClick={() => router.push('/customer?autostart=1&role=customer&view=frame')}
                >
                  Open Mobile App
                  <ArrowRight className="h-4 w-4" />
                </ShimmerButton>
                <Link
                  href="/admin"
                  className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 text-xs font-bold text-white transition-colors hover:bg-white/20"
                >
                  Admin Console
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
