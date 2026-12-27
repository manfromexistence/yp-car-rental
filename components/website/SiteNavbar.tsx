'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, ShieldCheck, Smartphone, User, Users } from 'lucide-react';
import { YpLogo } from '@/components/shell/YpLogo';
import { useAppStore } from '@/store/useAppStore';
import { cn } from '@/lib/utils';

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/fleet', label: 'Fleet' },
  { href: '/locations', label: 'Locations' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
];

export function SiteNavbar({ transparent = false }: { transparent?: boolean }) {
  const pathname = usePathname();
  const router = useRouter();
  const setActiveRole = useAppStore((s) => s.setActiveRole);
  const completeOnboarding = useAppStore((s) => s.completeOnboarding);
  const setViewMode = useAppStore((s) => s.setViewMode);
  const [portalOpen, setPortalOpen] = useState(false);

  const openPortal = (role: 'customer' | 'staff' | 'admin', mobilePreview = false) => {
    setPortalOpen(false);
    setActiveRole(role);
    completeOnboarding(role);
    if (mobilePreview) {
      setViewMode('frame');
      router.push(`/customer?autostart=1&role=${role}&view=frame`);
      return;
    }
    if (role === 'admin') router.push('/admin');
    else if (role === 'staff') router.push('/staff');
    else router.push('/customer?autostart=1&role=customer&view=frame');
  };

  return (
    <header
      className={cn(
        'sticky top-0 z-50 h-16 whitespace-nowrap w-full transition-colors duration-200',
        transparent
          ? 'border-b border-white/10 bg-[#0B1F4B]/75 text-white backdrop-blur-xl'
          : 'border-b border-[#E6ECF5] bg-white/88 text-[#0F172A] backdrop-blur-xl'
      )}
    >
      <div className="mx-auto flex h-full max-w-[1320px] items-center justify-between gap-8 px-6">
        {/* Zone 1: Brand Wordmark */}
        <Link
          href="/"
          className="shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D5BFF] rounded-lg"
          aria-label="YP Auto Rental home"
        >
          <YpLogo variant={transparent ? 'light' : 'dark'} size="sm" />
        </Link>

        {/* Zone 2: Glassmorphic Floating Navigation with layoutId Active Pill */}
        <nav
          aria-label="Main navigation"
          className={cn(
            'hidden items-center gap-1 rounded-2xl border p-1 md:flex',
            transparent
              ? 'border-white/12 bg-white/6 backdrop-blur-md'
              : 'border-[#E6ECF5] bg-[#F5F7FB]/80'
          )}
        >
          {NAV_LINKS.map((link) => {
            const active =
              link.href === '/'
                ? pathname === '/'
                : pathname?.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'relative whitespace-nowrap shrink-0 rounded-xl px-4 py-1.5 text-sm font-semibold transition-colors',
                  transparent
                    ? active
                      ? 'text-white'
                      : 'text-slate-300 hover:text-white'
                    : active
                    ? 'text-[#1D5BFF]'
                    : 'text-[#475569] hover:text-[#0B1F4B]'
                )}
              >
                {active && (
                  <motion.span
                    layoutId="site-nav-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className={cn(
                      'absolute inset-0 rounded-xl',
                      transparent
                        ? 'bg-white/14 shadow-inner shadow-white/10'
                        : 'bg-white shadow-sm ring-1 ring-[#E6ECF5]'
                    )}
                  />
                )}
                <span className="relative z-10">{link.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: Single Portal Action Menu with BeUI Spring Popover */}
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => setPortalOpen((prev) => !prev)}
            aria-expanded={portalOpen}
            className="inline-flex h-10 items-center gap-2 whitespace-nowrap shrink-0 rounded-xl bg-[#1D5BFF] px-4 text-xs font-semibold text-white shadow-sm shadow-[#1D5BFF]/25 transition-all hover:bg-[#1648D6] active:scale-[0.98]"
          >
            <span>Portal</span>
            <ChevronDown
              className={cn(
                'h-3.5 w-3.5 transition-transform duration-200',
                portalOpen && 'rotate-180'
              )}
            />
          </button>

          <AnimatePresence>
            {portalOpen && (
              <>
                <button
                  type="button"
                  aria-label="Close portal menu"
                  onClick={() => setPortalOpen(false)}
                  className="fixed inset-0 z-40 cursor-default"
                />
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.96 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                  className="absolute right-0 top-12 z-50 w-64 origin-top-right overflow-hidden rounded-2xl border border-[#E6ECF5] bg-white/98 p-1.5 text-[#0F172A] shadow-2xl backdrop-blur-xl"
                >
                  <p className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#94A3B8]">
                    Switch Role Portal
                  </p>
                  <button
                    type="button"
                    onClick={() => openPortal('customer', true)}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold transition-colors hover:bg-[#F5F7FB]"
                  >
                    <User className="h-4 w-4 text-[#1D5BFF]" />
                    <div>
                      <p className="text-[#0F172A]">Customer App</p>
                      <p className="text-[10px] font-normal text-[#64748B]">Book &amp; manage trips</p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => openPortal('staff')}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold transition-colors hover:bg-[#F5F7FB]"
                  >
                    <Users className="h-4 w-4 text-[#10B981]" />
                    <div>
                      <p className="text-[#0F172A]">Staff Operations</p>
                      <p className="text-[10px] font-normal text-[#64748B]">Inspections &amp; QR desk</p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => openPortal('admin')}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold transition-colors hover:bg-[#F5F7FB]"
                  >
                    <ShieldCheck className="h-4 w-4 text-[#0B1F4B]" />
                    <div>
                      <p className="text-[#0F172A]">Admin Executive Console</p>
                      <p className="text-[10px] font-normal text-[#64748B]">Analytics, fleet &amp; GPS</p>
                    </div>
                  </button>
                  <div className="my-1 h-px bg-[#E6ECF5]" />
                  <button
                    type="button"
                    onClick={() => openPortal('customer', true)}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-[#1D5BFF] transition-colors hover:bg-[#EBF1FF]"
                  >
                    <Smartphone className="h-4 w-4" />
                    <span>Open Mobile App View</span>
                  </button>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
