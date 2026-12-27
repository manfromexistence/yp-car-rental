'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { useCmsStore } from '@/store/cms-store';
import { useAppStore } from '@/store/useAppStore';
import { SiteNavbar } from './SiteNavbar';
import { SiteFooter } from './SiteFooter';
import { VehicleDetailView } from '@/components/customer/VehicleDetailView';
import { BookingFlowView } from '@/components/customer/BookingFlowView';

export function VehicleDetailPage({ vehicleId }: { vehicleId: string }) {
  const router = useRouter();
  const vehicles = useAppStore((s) => s.vehicles);
  const setActiveRole = useAppStore((s) => s.setActiveRole);
  const completeOnboarding = useAppStore((s) => s.completeOnboarding);
  const [bookingMode, setBookingMode] = useState(false);

  const hidden=useCmsStore(s=>s.data.fleet.vehicles.some(v=>v.id===vehicleId&&v.visible===false));
  const vehicle = hidden?undefined:vehicles.find((v) => v.id === vehicleId);

  return (
    <div className="min-h-screen bg-[#F5F7FB]">
      <SiteNavbar />

      <main className="mx-auto max-w-[1200px] px-6 py-10">
        <Link
          href="/fleet"
          className="mb-6 inline-flex items-center gap-2 text-xs font-bold text-[#475569] hover:text-[#1D5BFF]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Fleet Catalog
        </Link>

        {!vehicle ? (
          <p className="py-12 text-center text-sm text-[#64748B]">Vehicle not found.</p>
        ) : bookingMode ? (
          <BookingFlowView
            vehicle={vehicle}
            onBack={() => setBookingMode(false)}
            onCompleteViewBooking={() => {
              setActiveRole('customer');
              completeOnboarding('customer');
              router.push('/customer?autostart=1&role=customer');
            }}
          />
        ) : (
          <VehicleDetailView
            vehicle={vehicle}
            onBack={() => router.push('/fleet')}
            onBookNow={() => setBookingMode(true)}
          />
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
