'use client';
import { Operations } from '@/components/staff/Operations';
export default function Page() {
  return (
    <Operations
      today={new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/New_York' }).format(new Date())}
    />
  );
}
