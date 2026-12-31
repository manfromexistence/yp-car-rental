'use client';
import { MobileEntry } from '@/components/shell/MobileEntry';
import { useAppStore } from '@/store/useAppStore';
export default function YpAppEntry() {
  const role = useAppStore((s) => s.activeRole);
  const done = useAppStore((s) => s.hasCompletedOnboarding);
  return <MobileEntry currentRole={role} showOnboarding={!done} />;
}
