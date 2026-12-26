'use client';

import React, { useEffect, useRef, useSyncExternalStore } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useAppStore } from '@/store/useAppStore';
import { useIsMobile } from '@/hooks/use-mobile';
import { MobileFrameShell } from '@/components/shell/MobileFrameShell';
import { OnboardingFlow } from '@/components/onboarding/OnboardingFlow';
import { CustomerPortal } from '@/components/customer/CustomerPortal';
import { StaffPortal } from '@/components/staff/StaffPortal';
import { AdminPortal } from '@/components/admin/AdminPortal';
import { MarketingHome } from '@/components/website/MarketingHome';
import type { UserRole, ViewMode } from '@/lib/types';

const emptySubscribe = () => () => {};

function isValidRole(value: string | null): value is UserRole {
  return value === 'customer' || value === 'staff' || value === 'admin';
}

export function YpAppEntry({ forcedRole }: { forcedRole?: UserRole }) {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const isMobile = useIsMobile();

  const queryInfo = useSyncExternalStore(
    emptySubscribe,
    () => {
      if (typeof window === 'undefined') return '';
      return window.location.search;
    },
    () => ''
  );

  const hasCompletedOnboarding = useAppStore((s) => s.hasCompletedOnboarding);
  const onboardingStep = useAppStore((s) => s.onboardingStep);
  const activeRole = useAppStore((s) => s.activeRole);
  const setActiveRole = useAppStore((s) => s.setActiveRole);
  const setViewMode = useAppStore((s) => s.setViewMode);
  const completeOnboarding = useAppStore((s) => s.completeOnboarding);

  // Track initial URL/route sync so clicking Role Switcher afterwards is never overwritten
  const didSyncRef = useRef<string | null>(null);

  useEffect(() => {
    const syncKey = `${forcedRole ?? 'root'}|${window.location.search}`;
    if (didSyncRef.current === syncKey) return;
    didSyncRef.current = syncKey;

    const params = new URLSearchParams(window.location.search);
    const autostart = params.get('autostart') === '1';
    const roleParam = params.get('role');
    const viewParam = params.get('view') as ViewMode | null;

    if (viewParam === 'desktop' || viewParam === 'frame') {
      setViewMode(viewParam);
    }

    if (isValidRole(roleParam)) {
      setActiveRole(roleParam);
      if (autostart || forcedRole) completeOnboarding(roleParam);
    } else if (forcedRole) {
      setActiveRole(forcedRole);
      completeOnboarding(forcedRole);
    } else if (autostart) {
      completeOnboarding();
    }
  }, [forcedRole, setActiveRole, setViewMode, completeOnboarding]);

  if (!mounted) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B1F4B] text-white">
        <div className="text-center">
          <p className="text-3xl font-extrabold italic tracking-tight">YP</p>
          <p className="mt-1 text-xs font-bold tracking-[0.18em] text-slate-300">
            AUTO RENTAL
          </p>
        </div>
      </div>
    );
  }

  const params = new URLSearchParams(queryInfo);
  const forceFrame = params.get('view') === 'frame';
  const wantsAppMode = params.get('autostart') === '1' || params.has('role') || forceFrame;

  // 1. Desktop Root (/) → Full Luxury Multi-Page Car Rental Marketing Website
  if (!forcedRole && !isMobile && !wantsAppMode) {
    return <MarketingHome />;
  }

  // 2. Desktop /admin & /staff → Full-width Executive Dashboards (unless ?view=frame)
  if (!isMobile && !forceFrame && forcedRole === 'admin') {
    return <AdminPortal forceDesktopShell />;
  }
  if (!isMobile && !forceFrame && forcedRole === 'staff') {
    return <StaffPortal forceDesktopShell />;
  }

  // 3. Mobile (<768px) or explicit Phone Frame preview (/customer, ?view=frame)
  const showOnboarding = !forcedRole && !hasCompletedOnboarding;
  // Let user switch freely between Customer / Staff / Admin once mounted
  const currentRole = activeRole;

  return (
    <MobileFrameShell forceFullBleedDark={showOnboarding && onboardingStep === 'splash'}>
      <AnimatePresence mode="wait" initial={false}>
        {showOnboarding ? (
          <motion.div
            key="onboarding"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="flex flex-1 flex-col overflow-hidden"
          >
            <OnboardingFlow />
          </motion.div>
        ) : currentRole === 'staff' ? (
          <motion.div
            key="portal-staff"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-1 flex-col overflow-hidden"
          >
            <StaffPortal />
          </motion.div>
        ) : currentRole === 'admin' ? (
          <motion.div
            key="portal-admin"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-1 flex-col overflow-hidden"
          >
            <AdminPortal />
          </motion.div>
        ) : (
          <motion.div
            key="portal-customer"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-1 flex-col overflow-hidden"
          >
            <CustomerPortal />
          </motion.div>
        )}
      </AnimatePresence>
    </MobileFrameShell>
  );
}

