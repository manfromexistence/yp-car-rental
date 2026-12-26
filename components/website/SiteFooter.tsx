'use client';

import React from 'react';
import Link from 'next/link';
import { MapPin, Mail, Phone, Smartphone } from 'lucide-react';
import { YpLogo } from '@/components/shell/YpLogo';

export function SiteFooter() {
  return (
    <footer className="bg-[#0B1F4B] text-white">
      <div className="mx-auto max-w-[1320px] px-6 py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <YpLogo variant="light" size="md" />
            <p className="max-w-xs text-sm leading-relaxed text-slate-300">
              One App. Three Roles. Complete car rental management across Miami and 12+ Florida hubs.
            </p>
            <div className="space-y-2 text-xs text-slate-300">
              <p className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-[#F59E0B]" />
                Miami Intl Airport Hub, NW 25th St
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 text-[#F59E0B]" />
                +1 (305) 555-0100
              </p>
              <p className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-[#F59E0B]" />
                support@ypautorental.com
              </p>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Fleet &amp; Services
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
              <li><Link href="/fleet" className="hover:text-white transition-colors">All Vehicles</Link></li>
              <li><Link href="/fleet?category=SUV" className="hover:text-white transition-colors">SUVs &amp; Crossovers</Link></li>
              <li><Link href="/fleet?category=Luxury" className="hover:text-white transition-colors">Executive Luxury</Link></li>
              <li><Link href="/locations" className="hover:text-white transition-colors">Airport Pickup (MIA)</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Platform Portals
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
              <li><Link href="/customer" className="hover:text-white transition-colors">Customer App</Link></li>
              <li><Link href="/staff" className="hover:text-white transition-colors">Staff Operations</Link></li>
              <li><Link href="/admin" className="hover:text-white transition-colors">Admin Dashboard</Link></li>
              <li><Link href="/contact" className="hover:text-white transition-colors">24/7 Support Desk</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Mobile Apps
            </h3>
            <p className="mt-4 text-xs leading-relaxed text-slate-300">
              Verify your license in 60 seconds, unlock curbside pickup, and manage rentals on iOS &amp; Android.
            </p>
            <div className="mt-4 flex flex-col gap-2.5">
              <Link
                href="/customer"
                className="inline-flex items-center gap-2.5 rounded-xl border border-white/15 bg-white/8 px-3.5 py-2.5 text-xs font-semibold hover:bg-white/15 transition-colors"
              >
                <Smartphone className="h-4 w-4 text-[#F59E0B]" />
                <span>Download on App Store</span>
              </Link>
              <Link
                href="/customer"
                className="inline-flex items-center gap-2.5 rounded-xl border border-white/15 bg-white/8 px-3.5 py-2.5 text-xs font-semibold hover:bg-white/15 transition-colors"
              >
                <Smartphone className="h-4 w-4 text-[#10B981]" />
                <span>Get it on Google Play</span>
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} YP Auto Rental LLC. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <Link href="/about" className="hover:text-white transition-colors">About</Link>
            <Link href="/locations" className="hover:text-white transition-colors">Locations</Link>
            <Link href="/contact" className="hover:text-white transition-colors">Terms &amp; Privacy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
