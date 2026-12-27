'use client';

import React, { useEffect, useRef, useSyncExternalStore } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { useIsMobile } from '@/hooks/use-mobile';
import { StaffPortal } from '@/components/staff/StaffPortal';
import { AdminPortal } from '@/components/admin/AdminPortal';
import { YpLanding } from '@/components/yp-landing/YpLanding';
import { Onboarding } from '@/components/mobile-app/Onboarding';
import { CustomerApp } from '@/components/mobile-app/CustomerApp';
import { StaffApp } from '@/components/mobile-app/StaffApp';
import { AdminApp } from '@/components/mobile-app/AdminApp';
import type { UserRole, ViewMode } from '@/lib/types';

const emptySubscribe = () => () => {};

function isValidRole(value: string | null): value is UserRole {
  return value === 'customer' || value === 'staff' || value === 'admin';
}

export function YpAppEntry({ forcedRole }: { forcedRole?: UserRole }) {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const isMobile = useIsMobile();
  const isTauri =
    mounted && typeof window !== 'undefined' && ('__TAURI_INTERNALS__' in window || '__TAURI__' in window);

  const queryInfo = useSyncExternalStore(
    emptySubscribe,
    () => {
      if (typeof window === 'undefined') return '';
      return window.location.search;
    },
    () => '',
  );

  const hasCompletedOnboarding = useAppStore((s) => s.hasCompletedOnboarding);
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
    const roleQuery = params.get('role');
    const roleParam = forcedRole ?? (isValidRole(roleQuery) ? roleQuery : 'customer');
    const viewParam = params.get('view') as ViewMode | null;

    if (viewParam === 'desktop' || viewParam === 'frame') {
      setViewMode(viewParam);
    }

    if (isValidRole(roleParam)) {
      setActiveRole(roleParam);
      if (autostart || forcedRole || isValidRole(roleQuery)) completeOnboarding(roleParam);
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
          <img
            src="/images/yp-logo-white.png"
            alt="YP Auto Rental"
            width={243}
            height={126}
            className="mx-auto h-24 w-auto object-contain"
          />
        </div>
      </div>
    );
  }

  const params = new URLSearchParams(queryInfo);
  const forceFrame = params.get('view') === 'frame';
  const wantsAppMode = params.get('autostart') === '1' || params.has('role') || forceFrame;

  // 1. Public web landing page on desktop. Native and explicit app links retain the app shell.
  if (!forcedRole && !isMobile && !isTauri && !wantsAppMode) {
    return <YpLanding />;
  }

  // 2. Desktop /admin & /staff → Full-width Executive Dashboards (unless ?view=frame)
  if (!isMobile && !forceFrame && forcedRole === 'admin') {
    return <AdminPortal forceDesktopShell />;
  }
  if (!isMobile && !forceFrame && forcedRole === 'staff') {
    return <StaffPortal forceDesktopShell />;
  }

  // 3. Mobile app (client reference screens) or Phone Frame preview (?view=frame)
  const showOnboarding = !forcedRole && !hasCompletedOnboarding;
  const currentRole = forcedRole ?? activeRole;

  return (
    <div className="ma-root">
      {showOnboarding ? (
        <Onboarding onDone={() => {}} />
      ) : currentRole === 'staff' ? (
        <StaffApp />
      ) : currentRole === 'admin' ? (
        <AdminApp />
      ) : (
        <CustomerApp />
      )}
    </div>
  );
}
