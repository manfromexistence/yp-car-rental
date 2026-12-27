'use client';

import React from 'react';
import { ArrowLeft, Bell, X } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import type { UserRole } from '@/lib/types';

export function MobileAppBar({
  role,
  onBell,
  gray = false,
}: {
  role: UserRole;
  onBell: () => void;
  gray?: boolean;
}) {
  const unread = useAppStore(
    (s) => s.notifications.filter((n) => !n.read && (n.role === 'all' || n.role === role)).length,
  );
  return (
    <header className={`ma-appbar ${gray ? 'ma-appbar--gray' : ''}`}>
      <img src="/images/yp-logo.png" alt="YP Auto Rental" className="ma-appbar__logo" />
      <button
        type="button"
        onClick={onBell}
        aria-label={`Open notifications (${unread} unread)`}
        className="ma-iconbtn"
      >
        <Bell size={18} strokeWidth={2} />
        {unread > 0 && <span className="ma-iconbtn__dot" />}
      </button>
    </header>
  );
}

export function SubHeader({
  title,
  subtitle,
  onBack,
  right,
}: {
  title?: string;
  subtitle?: string;
  onBack: () => void;
  right?: React.ReactNode;
}) {
  return (
    <header className="ma-subheader">
      <button type="button" onClick={onBack} aria-label="Go back" className="ma-iconbtn ma-iconbtn--plain">
        <ArrowLeft size={20} />
      </button>
      <div className="ma-subheader__title">
        {title && <h1>{title}</h1>}
        {subtitle && <p>{subtitle}</p>}
      </div>
      {right}
    </header>
  );
}

export function BottomNav<T extends string>({
  items,
  active,
  onChange,
}: {
  items: Array<{ id: T; label: string; icon: React.ComponentType<{ className?: string }> }>;
  active: T;
  onChange: (id: T) => void;
}) {
  return (
    <nav className="ma-bottomnav" aria-label="App navigation">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onChange(item.id)}
            className={active === item.id ? 'is-active' : ''}
            aria-current={active === item.id ? 'page' : undefined}
          >
            <Icon />
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}

export function Stepper({ steps, current }: { steps: string[]; current: number }) {
  return (
    <div className="ma-steps">
      {steps.map((label, idx) => {
        const n = idx + 1;
        return (
          <div
            key={label}
            className={`ma-step ${n === current ? 'is-active' : ''} ${n < current ? 'is-done' : ''}`}
          >
            <span className="ma-step__num">{n < current ? '✓' : n}</span>
            <span>{label}</span>
          </div>
        );
      })}
    </div>
  );
}

export function Sheet({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  if (!open) return null;
  return (
    <div className="ma-modal-backdrop" onClick={onClose} role="presentation">
      <div className="ma-sheet" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={title}>
        <div className="ma-sheet__head">
          <h3>{title}</h3>
          <button type="button" onClick={onClose} aria-label="Close" className="ma-iconbtn ma-iconbtn--plain">
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

/** "Jan 10, 2027" */
export function fmtDate(iso: string): string {
  const d = new Date(`${iso}T12:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

/** "Sat, Jan 10, 2027" */
export function fmtDateWeekday(iso: string): string {
  const d = new Date(`${iso}T12:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
}

export function money(n: number, whole = false): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: whole ? 0 : 2,
  }).format(n);
}
