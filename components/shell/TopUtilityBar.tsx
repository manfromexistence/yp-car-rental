'use client';

import React from 'react';
import { motion } from 'motion/react';
import { Monitor, Smartphone, RotateCcw } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { YpLogo } from './YpLogo';
import type { UserRole } from '@/lib/types';
import { cn } from '@/lib/utils';

const ROLES: Array<{ id: UserRole; label: string }> = [
  { id: 'customer', label: 'Customer' },
  { id: 'staff', label: 'Staff' },
  { id: 'admin', label: 'Admin' },
];

export function TopUtilityBar({
  onRoleChange,
}: {
  onRoleChange?: (role: UserRole) => void;
}) {
  const activeRole = useAppStore((s) => s.activeRole);
  const viewMode = useAppStore((s) => s.viewMode);
  const setActiveRole = useAppStore((s) => s.setActiveRole);
  const setViewMode = useAppStore((s) => s.setViewMode);
  const hasCompletedOnboarding = useAppStore((s) => s.hasCompletedOnboarding);
  const completeOnboarding = useAppStore((s) => s.completeOnboarding);
  const resetOnboarding = useAppStore((s) => s.resetOnboarding);

  const handleRole = (role: UserRole) => {
    setActiveRole(role);
    if (!hasCompletedOnboarding) {
      completeOnboarding(role);
    }
    onRoleChange?.(role);
  };

  return (
    <header className="sticky top-0 z-50 hidden h-14 border-b border-[#E6ECF5] bg-white/95 backdrop-blur-md md:block">
      <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-6 px-6">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleRole('customer')}
          className="shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D5BFF] rounded-lg"
          aria-label="YP Auto Rental home"
        >
          <YpLogo size="sm" />
        </button>

        {/* Zone 2: Role Switcher Pill */}
        <nav
          aria-label="Role Switcher"
          className="flex items-center gap-1 rounded-xl bg-[#F1F5F9] p-1"
        >
          {ROLES.map((role) => {
            const active = hasCompletedOnboarding && activeRole === role.id;
            return (
              <button
                key={role.id}
                type="button"
                aria-pressed={active}
                onClick={() => handleRole(role.id)}
                className={cn(
                  'relative whitespace-nowrap shrink-0 rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors duration-150',
                  active ? 'text-white' : 'text-[#475569] hover:text-[#0F172A]'
                )}
              >
                {active && (
                  <motion.span
                    layoutId="topbar-role-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-lg bg-[#1D5BFF] shadow-sm"
                  />
                )}
                <span className="relative z-10">{role.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Zone 3: View Toggle & Onboarding Replay */}
        <div className="flex items-center gap-2 shrink-0">
          <div
            role="group"
            aria-label="Viewport Mode"
            className="flex items-center gap-0.5 rounded-xl border border-[#E6ECF5] bg-[#F5F7FB] p-0.5"
          >
            <button
              type="button"
              onClick={() => setViewMode('frame')}
              aria-pressed={viewMode === 'frame'}
              className={cn(
                'inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all',
                viewMode === 'frame'
                  ? 'bg-white text-[#0B1F4B] shadow-sm'
                  : 'text-[#64748B] hover:text-[#0F172A]'
              )}
            >
              <Smartphone className="h-3.5 w-3.5" />
              Mobile Frame
            </button>
            <button
              type="button"
              onClick={() => setViewMode('desktop')}
              aria-pressed={viewMode === 'desktop'}
              className={cn(
                'inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all',
                viewMode === 'desktop'
                  ? 'bg-white text-[#0B1F4B] shadow-sm'
                  : 'text-[#64748B] hover:text-[#0F172A]'
              )}
            >
              <Monitor className="h-3.5 w-3.5" />
              Desktop Web
            </button>
          </div>
          <button
            type="button"
            onClick={resetOnboarding}
            title="Preview Onboarding Flow"
            aria-label="Preview Onboarding Flow"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E6ECF5] bg-white text-[#64748B] transition-colors hover:bg-[#F5F7FB] hover:text-[#0F172A]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
}
