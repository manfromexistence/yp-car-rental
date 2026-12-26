'use client';

import React from 'react';
import { motion } from 'motion/react';
import { Wifi, BatteryFull, Signal, ShieldCheck, Car, Users } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { useIsMobile } from '@/hooks/use-mobile';
import { AuroraBackground } from '@/components/registries/AuroraBackground';
import { TopUtilityBar } from './TopUtilityBar';
import { YpLogo } from './YpLogo';
import type { UserRole } from '@/lib/types';
import { cn } from '@/lib/utils';

export function MobileFrameShell({
  children,
  onRoleChange,
  forceFullBleedDark = false,
}: {
  children: React.ReactNode;
  onRoleChange?: (role: UserRole) => void;
  forceFullBleedDark?: boolean;
}) {
  const isMobile = useIsMobile();
  const viewMode = useAppStore((s) => s.viewMode);
  const activeRole = useAppStore((s) => s.activeRole);
  const setActiveRole = useAppStore((s) => s.setActiveRole);
  const hasCompletedOnboarding = useAppStore((s) => s.hasCompletedOnboarding);
  const completeOnboarding = useAppStore((s) => s.completeOnboarding);

  const quickSwitch = (role: UserRole) => {
    setActiveRole(role);
    if (!hasCompletedOnboarding) completeOnboarding(role);
    onRoleChange?.(role);
  };

  if (isMobile) {
    return <div className="min-h-screen bg-[#F5F7FB]">{children}</div>;
  }

  return (
    <div className="min-h-screen bg-[#F5F7FB]">
      <TopUtilityBar onRoleChange={onRoleChange} />

      {/* Desktop Viewport (>=768px) */}
      <div>
        {viewMode === 'desktop' ? (
          <div className="mx-auto max-w-[1280px] px-6 py-6">{children}</div>
        ) : (
          <div className="relative min-h-[calc(100vh-3.5rem)] overflow-hidden bg-gradient-to-br from-[#071533] via-[#0B1F4B] to-[#122D69]">
            <AuroraBackground intensity="medium" />
            <div className="relative z-10 mx-auto flex min-h-[calc(100vh-3.5rem)] max-w-[1200px] items-center justify-center gap-16 px-8 py-4">
              {/* Left Showcase Context */}
              <div className="hidden max-w-sm flex-col text-white lg:flex">
                <YpLogo variant="light" size="md" className="self-start" />
                <h1 className="mt-7 text-4xl font-bold leading-[1.15] tracking-tight text-balance">
                  One App. Three Roles.
                </h1>
                <p className="mt-3 text-base leading-relaxed text-slate-300">
                  Complete car rental management for Customers, Operations Staff, and Business Admins — synced live in one workspace.
                </p>

                <div className="mt-8 space-y-2.5">
                  <p className="text-xs font-semibold text-slate-400">
                    Jump to role portal
                  </p>
                  <div className="grid gap-2">
                    {[
                      {
                        id: 'customer' as UserRole,
                        title: 'Customer Portal',
                        desc: 'Search, filter, book, pay & manage rentals',
                        icon: Car,
                      },
                      {
                        id: 'staff' as UserRole,
                        title: 'Staff Operations',
                        desc: 'Daily pickups, returns, QR scan & inspections',
                        icon: Users,
                      },
                      {
                        id: 'admin' as UserRole,
                        title: 'Admin Dashboard',
                        desc: 'Revenue, booking trends, fleet CRUD & contracts',
                        icon: ShieldCheck,
                      },
                    ].map((item) => {
                      const Icon = item.icon;
                      const isActive = hasCompletedOnboarding && activeRole === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => quickSwitch(item.id)}
                          aria-pressed={isActive}
                          className={cn(
                            'relative flex items-center gap-3.5 overflow-hidden rounded-2xl border p-3.5 text-left transition-colors',
                            isActive
                              ? 'border-[#1D5BFF] text-white shadow-lg shadow-[#071533]/35'
                              : 'border-white/12 bg-white/5 text-slate-200 hover:bg-white/10'
                          )}
                        >
                          {isActive && (
                            <motion.span
                              layoutId="frame-role-card-bg"
                              transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                              className="absolute inset-0 bg-white/14"
                            />
                          )}
                          <div
                            className={cn(
                              'relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors',
                              isActive ? 'bg-[#1D5BFF] text-white' : 'bg-white/10 text-slate-200'
                            )}
                          >
                            <Icon className="h-5 w-5" />
                          </div>
                          <div className="relative z-10 min-w-0">
                            <p className="text-sm font-semibold">{item.title}</p>
                            <p className="text-xs text-slate-300 truncate">{item.desc}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Phone Frame (390×844 scaled smoothly to fit viewport height) */}
              <div className="relative shrink-0">
                <div className="rounded-[48px] border-[9px] border-[#070E1F] bg-[#070E1F] shadow-[0_32px_90px_rgba(4,10,28,0.55)] ring-1 ring-white/15">
                  <div
                    className={cn(
                      'relative flex h-[min(780px,calc(100vh-108px))] w-[390px] flex-col overflow-hidden rounded-[39px]',
                      forceFullBleedDark ? 'bg-[#0B1F4B]' : 'bg-[#F5F7FB]'
                    )}
                  >
                    {/* Simulated iOS Status Bar */}
                    <div
                      className={cn(
                        'relative z-30 flex h-11 shrink-0 items-center justify-between px-7 text-[12px] font-bold',
                        forceFullBleedDark ? 'text-white bg-transparent' : 'text-[#0F172A] bg-white'
                      )}
                    >
                      <span className="tabular-nums">9:41</span>
                      <div className="h-5 w-24 rounded-full bg-[#070E1F]" aria-hidden="true" />
                      <div className="flex items-center gap-1.5">
                        <Signal className="h-3.5 w-3.5" />
                        <Wifi className="h-3.5 w-3.5" />
                        <BatteryFull className="h-4 w-4" />
                      </div>
                    </div>

                    {/* App Viewport Content */}
                    <div className="relative flex flex-1 flex-col overflow-hidden">
                      {children}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
