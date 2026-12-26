'use client';

import React, { useEffect } from 'react';
import { Command } from 'cmdk';
import {
  BarChart3,
  CalendarCheck,
  Car,
  FileSignature,
  LayoutGrid,
  MapPin,
  Search,
  Settings,
  UserCheck,
  Users,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useAppStore } from '@/store/useAppStore';

export type CommandTarget =
  | { type: 'view'; view: string }
  | { type: 'booking'; id: string }
  | { type: 'vehicle'; id: string }
  | { type: 'customer'; id: string };

export function AdminCommandPalette({
  open,
  onOpenChange,
  onSelect,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (target: CommandTarget) => void;
}) {
  const bookings = useAppStore((s) => s.bookings);
  const vehicles = useAppStore((s) => s.vehicles);
  const customers = useAppStore((s) => s.customers);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        onOpenChange(!open);
      }
      if (e.key === 'Escape' && open) {
        onOpenChange(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onOpenChange]);

  const choose = (target: CommandTarget) => {
    onSelect(target);
    onOpenChange(false);
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[130] flex items-start justify-center px-4 pt-[12vh]"
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
        >
          <motion.button
            type="button"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            aria-label="Close command palette"
            onClick={() => onOpenChange(false)}
            className="absolute inset-0 bg-[#0B1F4B]/45 backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -8 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-xl overflow-hidden rounded-2xl border border-[#E6ECF5] bg-white shadow-2xl"
          >
            <Command className="w-full" label="Jump to booking, vehicle, or page">
              <div className="flex items-center gap-2.5 border-b border-[#E6ECF5] px-4 py-3">
                <Search className="h-4 w-4 shrink-0 text-[#64748B]" />
                <Command.Input
                  autoFocus
                  placeholder="Jump to booking ID, vehicle, customer, or page..."
                  className="w-full bg-transparent text-sm text-[#0F172A] placeholder:text-[#94A3B8] outline-none"
                />
                <kbd className="hidden rounded border border-[#E6ECF5] bg-[#F5F7FB] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#64748B] sm:inline-block">
                  ESC
                </kbd>
              </div>
              <Command.List className="max-h-[360px] overflow-y-auto p-2 text-xs">
                <Command.Empty className="py-8 text-center text-sm text-[#64748B]">
                  No matching results found.
                </Command.Empty>

                <Command.Group
                  heading="Pages"
                  className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:font-bold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-[#94A3B8]"
                >
                  {[
                    { id: 'dashboard', label: 'Overview Dashboard', icon: LayoutGrid },
                    { id: 'bookings', label: 'Bookings Workspace', icon: CalendarCheck },
                    { id: 'vehicles', label: 'Fleet & Vehicles', icon: Car },
                    { id: 'gps', label: 'Live GPS Tracking', icon: MapPin },
                    { id: 'contracts', label: 'Digital Contracts', icon: FileSignature },
                    { id: 'customers', label: 'Customers Directory', icon: Users },
                    { id: 'staff', label: 'Staff Team', icon: UserCheck },
                    { id: 'reports', label: 'Reports & Export', icon: BarChart3 },
                    { id: 'settings', label: 'Workspace Settings', icon: Settings },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <Command.Item
                        key={item.id}
                        value={item.label}
                        onSelect={() => choose({ type: 'view', view: item.id })}
                        className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 font-medium text-[#334155] aria-selected:bg-[#EBF1FF] aria-selected:text-[#1D5BFF]"
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        <span>{item.label}</span>
                      </Command.Item>
                    );
                  })}
                </Command.Group>

                <Command.Group
                  heading="Bookings"
                  className="mt-2 [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:font-bold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-[#94A3B8]"
                >
                  {bookings.slice(0, 6).map((b) => (
                    <Command.Item
                      key={b.id}
                      value={`${b.id} ${b.vehicleName} ${b.customerName}`}
                      onSelect={() => choose({ type: 'booking', id: b.id })}
                      className="flex cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-[#334155] aria-selected:bg-[#EBF1FF] aria-selected:text-[#1D5BFF]"
                    >
                      <span className="truncate font-medium">
                        <span className="mr-2 font-mono font-bold">{b.id}</span>
                        {b.vehicleName} · {b.customerName}
                      </span>
                      <span className="shrink-0 text-[10px] font-semibold opacity-75">
                        {b.status}
                      </span>
                    </Command.Item>
                  ))}
                </Command.Group>

                <Command.Group
                  heading="Fleet Vehicles"
                  className="mt-2 [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:font-bold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-[#94A3B8]"
                >
                  {vehicles.map((v) => (
                    <Command.Item
                      key={v.id}
                      value={`${v.name} ${v.plate} ${v.category}`}
                      onSelect={() => choose({ type: 'vehicle', id: v.id })}
                      className="flex cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-[#334155] aria-selected:bg-[#EBF1FF] aria-selected:text-[#1D5BFF]"
                    >
                      <span className="truncate font-medium">
                        {v.name} · <span className="font-mono text-[11px]">{v.plate}</span>
                      </span>
                      <span className="shrink-0 text-[10px] font-semibold opacity-75">
                        {v.status}
                      </span>
                    </Command.Item>
                  ))}
                </Command.Group>

                <Command.Group
                  heading="Customers"
                  className="mt-2 [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:font-bold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-[#94A3B8]"
                >
                  {customers.map((c) => (
                    <Command.Item
                      key={c.id}
                      value={`${c.name} ${c.email}`}
                      onSelect={() => choose({ type: 'customer', id: c.id })}
                      className="flex cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-[#334155] aria-selected:bg-[#EBF1FF] aria-selected:text-[#1D5BFF]"
                    >
                      <span className="truncate font-medium">{c.name}</span>
                      <span className="shrink-0 text-[10px] opacity-75">{c.email}</span>
                    </Command.Item>
                  ))}
                </Command.Group>
              </Command.List>
            </Command>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
