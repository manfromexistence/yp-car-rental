'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Clock, MapPin, Phone, Plane, ArrowRight } from 'lucide-react';
import { SiteNavbar } from '@/components/website/SiteNavbar';
import { SiteFooter } from '@/components/website/SiteFooter';
import { SpotlightCard } from '@/components/motion/MotionPrimitives';
import { AuroraBackground } from '@/components/registries/AuroraBackground';
import { Card } from '@/components/ui/primitives';
import { cn } from '@/lib/utils';

const HUBS = [
  {
    id: 'mia',
    name: 'Miami International Airport (MIA)',
    address: '3900 NW 25th St, Curbside Arrivals Level',
    hours: 'Open 24/7',
    phone: '+1 (305) 555-0100',
    tag: 'Primary Airport Hub',
    notes: 'Meet your specialist directly outside arrivals with your digital QR pass.',
  },
  {
    id: 'brickell',
    name: 'Brickell Financial District',
    address: '801 Brickell Ave, Garage Level P2',
    hours: '7:00 AM – 10:00 PM Daily',
    phone: '+1 (305) 555-0148',
    tag: 'City Express Hub',
    notes: 'Ideal for corporate weekly rentals and executive sedans.',
  },
  {
    id: 'southbeach',
    name: 'Miami Beach · Collins Ave',
    address: '1640 Collins Ave, Miami Beach, FL 33139',
    hours: '8:00 AM – 9:00 PM Daily',
    phone: '+1 (305) 555-0172',
    tag: 'Coastal Hub',
    notes: 'Direct pickup for SUVs, crossovers, and weekend getaways.',
  },
  {
    id: 'coralgables',
    name: 'Coral Gables · Miracle Mile',
    address: '215 Miracle Mile, Coral Gables, FL 33134',
    hours: '8:00 AM – 8:00 PM Daily',
    phone: '+1 (305) 555-0185',
    tag: 'Neighborhood Hub',
    notes: 'Quiet pickup bays with complimentary license check assistance.',
  },
];

export default function LocationsPage() {
  const [selectedId, setSelectedId] = useState(HUBS[0].id);
  const selected = HUBS.find((h) => h.id === selectedId) ?? HUBS[0];

  return (
    <div className="min-h-screen bg-[#F5F7FB]">
      <SiteNavbar />
      <main className="mx-auto max-w-[1320px] px-6 py-14">
        <h1 className="text-3xl font-extrabold tracking-tight text-[#0B1F4B] sm:text-4xl">
          Pickup Hubs &amp; Airport Service
        </h1>
        <p className="mt-2 max-w-xl text-sm text-[#64748B]">
          Pick up at Miami International Airport curbside or any of our South Florida hubs.
        </p>

        <div className="mt-10 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="grid gap-4 sm:grid-cols-2">
            {HUBS.map((hub) => {
              const active = hub.id === selected.id;
              return (
                <SpotlightCard
                  key={hub.id}
                  className={cn(
                    active && 'border-[#1D5BFF] bg-[#EBF1FF]/60 shadow-sm'
                  )}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedId(hub.id)}
                    className="h-full w-full p-5 text-left"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-[#1D5BFF]">{hub.tag}</span>
                      {hub.id === 'mia' && <Plane className="h-4 w-4 text-[#0B1F4B]" />}
                    </div>
                    <h2 className="mt-2 text-base font-bold text-[#0B1F4B]">{hub.name}</h2>
                    <p className="mt-1 text-xs text-[#64748B]">{hub.address}</p>
                    <p className="mt-3 text-xs font-semibold text-[#10B981]">{hub.hours}</p>
                  </button>
                </SpotlightCard>
              );
            })}
          </div>

          <Card className="relative flex flex-col justify-between overflow-hidden border-transparent bg-[#071533] p-7 text-white">
            <AuroraBackground intensity="subtle" />
            <div className="relative z-10 space-y-4">
              <p className="text-xs font-bold uppercase tracking-wider text-[#F59E0B]">
                Selected Hub
              </p>
              <h2 className="text-2xl font-extrabold">{selected.name}</h2>
              <p className="text-sm text-slate-300 leading-relaxed">{selected.notes}</p>
              <div className="space-y-2.5 pt-2 text-sm text-slate-200">
                <p className="flex items-center gap-2.5">
                  <MapPin className="h-4 w-4 text-[#F59E0B]" /> {selected.address}
                </p>
                <p className="flex items-center gap-2.5">
                  <Clock className="h-4 w-4 text-[#F59E0B]" /> {selected.hours}
                </p>
                <p className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 text-[#F59E0B]" /> {selected.phone}
                </p>
              </div>
            </div>
            <Link
              href="/fleet"
              className="relative z-10 mt-8 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#1D5BFF] px-5 text-xs font-bold text-white hover:bg-[#1648D6]"
            >
              Browse Vehicles at This Hub
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Card>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
