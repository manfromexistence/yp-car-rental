'use client';
import type { UserRole } from '@/lib/types';
import { Onboarding } from '@/components/mobile-app/Onboarding';
import { CustomerApp } from '@/components/mobile-app/CustomerApp';
import { StaffApp } from '@/components/mobile-app/StaffApp';
import { AdminApp } from '@/components/mobile-app/AdminApp';
export function MobileEntry({
  currentRole,
  showOnboarding,
}: {
  currentRole: UserRole;
  showOnboarding: boolean;
}) {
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
