'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import {
  CalendarCheck,
  Car,
  ChevronRight,
  ClipboardCheck,
  Clock,
  ExternalLink,
  FileText,
  Home,
  KeyRound,
  MoreHorizontal,
  QrCode,
  RotateCcw,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { useIsMobile } from '@/hooks/use-mobile';

import { YpLogo } from '@/components/shell/YpLogo';
import { NotificationBellButton, NotificationDrawer } from '@/components/shell/NotificationDrawer';
import { VehicleImage } from '@/components/shell/VehicleImage';
import { NumberTicker } from '@/components/motion/MotionPrimitives';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarInset,
  SidebarMenuButton,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from '@/components/ui/sidebar';
import { Button, Card, Input, Modal } from '@/components/ui/primitives';
import { balance } from '@/lib/operations';
import { Operations } from './Operations';
import { InspectionStepper } from './InspectionStepper';
import { cn, formatDateCompact, formatMileage } from '@/lib/utils';
import type { Booking } from '@/lib/types';

type StaffTab = 'operations' | 'home' | 'bookings' | 'vehicles' | 'documents' | 'more';

function StaffSidebarBrand() {
  const { collapsed } = useSidebar();
  return (
    <SidebarHeader>
      {collapsed ? (
        <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-xl bg-[#0B1F4B] text-sm font-extrabold italic text-white">
          YP
        </div>
      ) : (
        <YpLogo size="sm" />
      )}
    </SidebarHeader>
  );
}

function StaffSidebarLinks() {
  const { collapsed } = useSidebar();
  return (
    <SidebarFooter className="space-y-1">
      <Link
        href="/"
        className={cn(
          'flex h-8 items-center gap-2.5 rounded-lg px-2.5 text-xs font-semibold text-[#475569] hover:bg-[#F5F7FB] hover:text-[#0B1F4B]',
          collapsed && 'justify-center px-0',
        )}
      >
        <ExternalLink className="h-3.5 w-3.5 shrink-0" />
        {!collapsed && <span>Public Website</span>}
      </Link>
      <Link
        href="/admin"
        className={cn(
          'flex h-8 items-center gap-2.5 rounded-lg px-2.5 text-xs font-semibold text-[#475569] hover:bg-[#F5F7FB] hover:text-[#0B1F4B]',
          collapsed && 'justify-center px-0',
        )}
      >
        <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
        {!collapsed && <span>Admin Console</span>}
      </Link>
    </SidebarFooter>
  );
}

export function StaffPortal({ forceDesktopShell = false }: { forceDesktopShell?: boolean }) {
  const isMobile = useIsMobile();
  const bookings = useAppStore((s) => s.bookings);
  const inspections = useAppStore((s) => s.inspections);
  const vehicles = useAppStore((s) => s.vehicles);
  const viewMode = useAppStore((s) => s.viewMode);
  const updateBookingStatus = useAppStore((s) => s.updateBookingStatus);
  const showToast = useAppStore((s) => s.showToast);

  const useDesktopOps = !isMobile && (forceDesktopShell || viewMode === 'desktop');

  const [tab, setTab] = useState<StaffTab>('home');
  const [inspectingBooking, setInspectingBooking] = useState<Booking | null>(null);
  const [qrOpen, setQrOpen] = useState(false);
  const [qrLookup, setQrLookup] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);

  const [stageFilter, setStageFilter] = useState('');
  const [inspectionSearch, setInspectionSearch] = useState('');
  const [paymentFilter, setPaymentFilter] = useState('');
  const [plan, setPlan] = useState('All plans');
  const [locationFilter, setLocationFilter] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/New_York' }).format(new Date());
  const visibleBookings = bookings.filter((b) => {
    if (
      (locationFilter && b.pickupLocation !== locationFilter) ||
      (fromDate && b.returnDate < fromDate) ||
      (toDate && b.pickupDate > toDate)
    )
      return false;
    if (paymentFilter && balance(b).status !== paymentFilter) return false;
    if (status && b.status !== status) return false;
    if (
      ![b.id, b.vehicleName, b.customerName, b.pickupLocation]
        .join(' ')
        .toLowerCase()
        .includes(query.trim().toLowerCase())
    )
      return false;
    if (plan === 'All plans') return true;
    if (['Completed', 'Cancelled', 'Failed'].includes(b.status)) return false;
    switch (plan) {
      case 'Pickups today':
        return b.pickupDate === today;
      case 'Returns today':
        return b.returnDate === today;
      case 'Current rentals':
        return b.status === 'Active';
      case 'Overdue returns':
        return b.status === 'Active' && b.returnDate < today;
      case 'Upcoming bookings':
        return b.pickupDate > today;
      case 'Upcoming returns':
        return b.returnDate > today;
      case 'Payment due':
        return balance(b).due > 0;
      case 'No show':
        return b.pickupDate < today && b.status === 'Confirmed';
    }
  });
  const open = bookings.filter((b) => ['Confirmed', 'Active'].includes(b.status));
  const kpis = {
    pickups: open.filter((b) => b.status === 'Confirmed' && b.pickupDate === today).length,
    returns: open.filter((b) => b.status === 'Active' && b.returnDate === today).length,
    pending: open.filter(
      (b) =>
        !inspections.some(
          (i) =>
            i.bookingId === b.id && (i.stage ?? 'Pickup') === (b.status === 'Active' ? 'Return' : 'Pickup'),
        ),
    ).length,
    activeRentals: open.filter((b) => b.status === 'Active').length,
  };

  const handleQrSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = qrLookup.trim().toLowerCase().replace(/^#/, '');
    const match = bookings.find(
      (b) =>
        b.id.toLowerCase().replace(/^#/, '').includes(cleaned) ||
        b.customerName.toLowerCase().includes(cleaned),
    );
    if (match) {
      setQrOpen(false);
      setQrLookup('');
      setInspectingBooking(match);
    } else {
      showToast({
        title: 'Booking not found',
        description: `No reservation matches "${qrLookup}". Try #YP-4278.`,
        variant: 'error',
      });
    }
  };

  if (inspectingBooking) {
    return (
      <div
        className={cn(
          'flex flex-col bg-[#F5F7FB]',
          useDesktopOps ? 'min-h-screen p-6' : 'min-h-screen md:min-h-0 md:h-full',
        )}
      >
        <main className={cn('flex-1 overflow-y-auto pb-8', useDesktopOps && 'mx-auto w-full max-w-2xl')}>
          <InspectionStepper
            booking={inspectingBooking}
            onBack={() => setInspectingBooking(null)}
            onCompleted={() => {
              setInspectingBooking(null);
              setTab('bookings');
            }}
          />
        </main>
      </div>
    );
  }

  const content = (
    <>
      {tab === 'operations' && <Operations today={today} />}
      {tab === 'home' && (
        <div className="space-y-5">
          {!useDesktopOps && (
            <div className="flex items-center justify-between">
              <YpLogo size="sm" />
              <NotificationBellButton role="staff" onOpen={() => setNotifOpen(true)} />
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#0B1F4B] text-sm font-extrabold text-white">
                MD
              </div>
              <div>
                <h1 className="text-lg font-extrabold text-[#0B1F4B] sm:text-xl">Hello, Staff</h1>
                <p className="text-xs text-[#64748B]">Operations Team · {today}</p>
              </div>
            </div>
            {useDesktopOps && (
              <Button size="sm" onClick={() => setQrOpen(true)}>
                <QrCode className="h-4 w-4" />
                Scan / Lookup Booking
              </Button>
            )}
          </div>

          <Button variant="outline" onClick={() => setTab('operations')}>
            Calendar, pricing &amp; operations
          </Button>
          <div className={cn('grid gap-3', useDesktopOps ? 'grid-cols-2 lg:grid-cols-4' : 'grid-cols-2')}>
            <Card data-testid="staff-kpi-pickups" className="bg-[#ECFDF5] border-[#D1FAE5] p-4">
              <KeyRound className="h-4.5 w-4.5 text-[#10B981]" />
              <p className="mt-2 text-2xl font-extrabold text-[#0B1F4B]">
                <NumberTicker value={kpis.pickups} />
              </p>
              <p className="text-xs font-semibold text-[#047857]">Pickups</p>
            </Card>
            <Card data-testid="staff-kpi-returns" className="bg-[#EFF6FF] border-[#DBEAFE] p-4">
              <RotateCcw className="h-4.5 w-4.5 text-[#1D5BFF]" />
              <p className="mt-2 text-2xl font-extrabold text-[#0B1F4B]">
                <NumberTicker value={kpis.returns} />
              </p>
              <p className="text-xs font-semibold text-[#1E40AF]">Returns</p>
            </Card>
            <Card data-testid="staff-kpi-pending" className="bg-[#FFFBEB] border-[#FEF3C7] p-4">
              <Clock className="h-4.5 w-4.5 text-[#F59E0B]" />
              <p className="mt-2 text-2xl font-extrabold text-[#0B1F4B]">
                <NumberTicker value={kpis.pending} />
              </p>
              <p className="text-xs font-semibold text-[#B45309]">Pending</p>
            </Card>
            <Card data-testid="staff-kpi-active" className="bg-[#F5F3FF] border-[#EDE9FE] p-4">
              <Car className="h-4.5 w-4.5 text-[#4F46E5]" />
              <p className="mt-2 text-2xl font-extrabold text-[#0B1F4B]">
                <NumberTicker value={kpis.activeRentals} />
              </p>
              <p className="text-xs font-semibold text-[#4338CA]">Active Rentals</p>
            </Card>
          </div>

          <Card className="divide-y divide-[#E6ECF5] overflow-hidden">
            {[
              {
                title: 'Bookings',
                subtitle: `${bookings.length} active reservation records`,
                icon: CalendarCheck,
                onClick: () => setTab('bookings'),
              },
              {
                title: 'Vehicle Inspections',
                subtitle: 'Start 4-step pickup or return check',
                icon: ClipboardCheck,
                onClick: () => {
                  const target = bookings.find((b) => b.inspectionStatus === 'Pending') ?? bookings[0];
                  if (target) setInspectingBooking(target);
                },
              },
              {
                title: 'Vehicle Documents',
                subtitle: 'Registration, insurance & service logs',
                icon: FileText,
                onClick: () => setTab('documents'),
              },
              {
                title: 'Fleet Management',
                subtitle: `${vehicles.length} vehicles tracked`,
                icon: Car,
                onClick: () => setTab('vehicles'),
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.title}
                  type="button"
                  onClick={item.onClick}
                  className="flex w-full items-center gap-3.5 px-4 py-3.5 text-left transition-colors hover:bg-[#F8FAFC]"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F1F5F9] text-[#0B1F4B]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-[#0F172A]">{item.title}</p>
                    <p className="truncate text-xs text-[#64748B]">{item.subtitle}</p>
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 text-[#94A3B8]" />
                </button>
              );
            })}
          </Card>
        </div>
      )}

      {tab === 'bookings' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-lg font-extrabold text-[#0B1F4B]">Pickups &amp; Bookings</h1>
              <p className="text-xs text-[#64748B]">Synced live with Customer reservations</p>
            </div>
            <Button variant="outline" size="sm" onClick={() => setQrOpen(true)}>
              <QrCode className="h-3.5 w-3.5" /> Scan
            </Button>
          </div>
          <div className="flex flex-wrap gap-2 text-sm">
            <input
              type="search"
              className="min-w-0 flex-auto rounded-xl border bg-white p-3"
              placeholder="Booking, customer, vehicle or location"
              aria-label="Search bookings"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <select
              className="rounded-xl border bg-white p-3"
              aria-label="Operational plan"
              value={plan}
              onChange={(e) => setPlan(e.target.value)}
            >
              {[
                'All plans',
                'Pickups today',
                'Returns today',
                'Current rentals',
                'Overdue returns',
                'Upcoming bookings',
                'Upcoming returns',
                'Payment due',
                'No show',
              ].map((label) => (
                <option key={label}>{label}</option>
              ))}
            </select>
            <select
              className="rounded-xl border bg-white p-3"
              aria-label="Booking status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="">All statuses</option>
              {[...new Set(bookings.map((b) => b.status))].map((label) => (
                <option key={label}>{label}</option>
              ))}
            </select>
          </div>
          <div className="flex flex-wrap gap-2 text-sm">
            <select
              aria-label="Pickup location"
              className="max-w-full rounded-lg border p-2"
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
            >
              <option value="">All locations</option>
              {[...new Set(bookings.map((b) => b.pickupLocation))].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
            <label>
              From{' '}
              <input
                type="date"
                className="rounded-lg border p-2"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
              />
            </label>
            <label>
              To{' '}
              <input
                type="date"
                className="rounded-lg border p-2"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
              />
            </label>
            <select
              aria-label="Payment status"
              className="rounded-lg border bg-white p-2"
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value)}
            >
              <option value="">All payments</option>
              {['Paid', 'Partial', 'Unpaid', 'Unverified', 'Void'].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </div>
          {!visibleBookings.length && <p>No reservations match these filters.</p>}
          <div className={cn('grid gap-3', useDesktopOps ? 'lg:grid-cols-2' : 'grid-cols-1')}>
            {visibleBookings.map((booking) => (
              <Card key={booking.id} className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-mono text-xs font-bold text-[#1D5BFF] tabular-nums">{booking.id}</p>
                    <h2 className="text-sm font-bold text-[#0F172A]">{booking.vehicleName}</h2>
                    <p className="text-xs">
                      {balance(booking).status} · Balance ${balance(booking).due.toFixed(2)}
                    </p>
                    <p className="text-xs text-[#64748B]">
                      {booking.customerName} · {formatDateCompact(booking.pickupDate)} –{' '}
                      {formatDateCompact(booking.returnDate)}
                    </p>
                  </div>
                  <span
                    className={cn(
                      'text-xs font-bold',
                      booking.inspectionStatus === 'Completed' ? 'text-[#10B981]' : 'text-[#F59E0B]',
                    )}
                  >
                    {booking.inspectionStatus === 'Completed'
                      ? `Inspected (${booking.inspectionCondition})`
                      : 'Pending Check'}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    disabled={!['Active', 'Confirmed'].includes(booking.status)}
                    onClick={() => setInspectingBooking(booking)}
                  >
                    <ClipboardCheck className="h-3.5 w-3.5" />
                    {booking.status === 'Active' ? 'Return inspection' : 'Pickup inspection'}
                  </Button>
                  <span className="self-center whitespace-nowrap text-xs font-semibold">
                    {booking.status}
                  </span>
                  {['Pending', 'Waiting Confirmation', 'Confirmed'].includes(booking.status) && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        updateBookingStatus(
                          booking.id,
                          booking.status === 'Confirmed' ? 'Active' : 'Confirmed',
                        )
                      }
                    >
                      {booking.status === 'Confirmed' ? 'Start rental' : 'Confirm'}
                    </Button>
                  )}
                  {booking.status === 'Active' && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        updateBookingStatus(booking.id, 'Completed');
                        showToast({ title: `${booking.id} marked returned`, variant: 'success' });
                      }}
                    >
                      Mark Returned
                    </Button>
                  )}
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {tab === 'vehicles' && (
        <div className="space-y-4">
          <h1 className="text-lg font-extrabold text-[#0B1F4B]">Fleet Readiness</h1>
          <div
            className={cn('grid gap-3', useDesktopOps ? 'md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1')}
          >
            {vehicles.map((v) => (
              <Card key={v.id} className="flex items-center gap-3 p-3">
                <VehicleImage
                  src={v.imageUrl}
                  alt={v.name}
                  category={v.category}
                  className="h-16 w-22 shrink-0 rounded-xl"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-[#0F172A]">{v.name}</p>
                  <p className="font-mono text-[11px] text-[#64748B]">{v.plate}</p>
                  <p className="mt-1 text-xs text-[#334155] tabular-nums">
                    {formatMileage(v.mileage)} ·{' '}
                    <span
                      className={cn(
                        'font-semibold',
                        v.status === 'Available'
                          ? 'text-[#10B981]'
                          : v.status === 'Maintenance'
                            ? 'text-[#EF4444]'
                            : 'text-[#1D5BFF]',
                      )}
                    >
                      {v.status}
                    </span>
                  </p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {tab === 'documents' && (
        <div className="space-y-4">
          <h1 className="text-lg font-extrabold text-[#0B1F4B]">Vehicle Documents</h1>
          <div className={cn('grid gap-2.5', useDesktopOps ? 'md:grid-cols-2' : 'grid-cols-1')}>
            {vehicles.map((v) => (
              <Card key={v.id} className="p-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-bold text-[#0F172A]">{v.name}</p>
                  <span className="font-mono text-xs text-[#64748B]">{v.plate}</span>
                </div>
                <div className="mt-2 grid grid-cols-3 gap-2 text-[11px] text-[#64748B] tabular-nums">
                  <div>
                    <span className="block font-medium">Registration</span>
                    <span className="font-semibold text-[#0F172A]">{v.documents.registrationExpiry}</span>
                  </div>
                  <div>
                    <span className="block font-medium">Insurance</span>
                    <span className="font-semibold text-[#0F172A]">{v.documents.insuranceExpiry}</span>
                  </div>
                  <div>
                    <span className="block font-medium">Last Service</span>
                    <span className="font-semibold text-[#0F172A]">{v.documents.lastServiceDate}</span>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {tab === 'more' && (
        <div className="space-y-4">
          <h1 className="text-lg font-extrabold text-[#0B1F4B]">Completed Inspections</h1>
          <div className="flex flex-wrap gap-2 text-sm">
            <input
              type="search"
              className="min-w-0 rounded-xl border p-3"
              value={inspectionSearch}
              onChange={(e) => setInspectionSearch(e.target.value)}
              placeholder="Search inspections"
            />
            <select
              className="rounded-xl border p-3"
              aria-label="Inspection type"
              value={stageFilter}
              onChange={(e) => setStageFilter(e.target.value)}
            >
              <option value="">All types</option>
              <option>Pickup</option>
              <option>Return</option>
            </select>
            <Button onClick={() => setTab('bookings')}>New inspection</Button>
          </div>
          {inspections.length === 0 ? (
            <Card className="p-8 text-center">
              <p className="text-sm font-bold text-[#0F172A]">No inspections submitted yet</p>
              <p className="mt-1 text-xs text-[#64748B]">
                Complete a pickup inspection to log mileage, fuel level, and condition photos.
              </p>
              {bookings[0] && (
                <Button size="sm" className="mt-4" onClick={() => setInspectingBooking(bookings[0])}>
                  Start Inspection
                </Button>
              )}
            </Card>
          ) : (
            inspections
              .filter(
                (i) =>
                  (!stageFilter || (i.stage ?? 'Pickup') === stageFilter) &&
                  [
                    i.bookingId,
                    i.notes,
                    i.inspectorName,
                    i.condition,
                    vehicles.find((v) => v.id === i.vehicleId)?.name,
                  ]
                    .join(' ')
                    .toLowerCase()
                    .includes(inspectionSearch.trim().toLowerCase()),
              )
              .map((ins) => (
                <Card key={ins.id} className="p-4 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-[#1D5BFF]">
                      {ins.bookingId} · {ins.stage ?? 'Pickup'}
                    </span>
                    <span className="font-bold text-[#10B981]">{ins.condition}</span>
                  </div>
                  <p className="text-[#334155] tabular-nums">
                    {formatMileage(ins.mileage)} · Fuel {ins.fuelLevel}% · Inspector: {ins.inspectorName}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {ins.photos.map((src, i) => (
                      <img
                        key={i}
                        className="h-28 rounded-lg"
                        alt={(ins.stage ?? 'Pickup') + ' inspection ' + (i + 1)}
                        src={src}
                      />
                    ))}
                  </div>
                  {ins.notes && <p className="text-[#64748B]">{ins.notes}</p>}
                </Card>
              ))
          )}
        </div>
      )}
    </>
  );

  if (useDesktopOps) {
    return (
      <SidebarProvider>
        <Sidebar>
          <StaffSidebarBrand />
          <SidebarContent>
            <SidebarGroup label="Daily Operations">
              <SidebarMenuButton
                icon={Home}
                label="Dashboard"
                active={tab === 'home'}
                onClick={() => setTab('home')}
              />
              <SidebarMenuButton
                icon={CalendarCheck}
                label="Bookings"
                active={tab === 'bookings'}
                badge={bookings.length}
                onClick={() => setTab('bookings')}
              />
              <SidebarMenuButton
                icon={Clock}
                label="Rental operations"
                active={tab === 'operations'}
                onClick={() => setTab('operations')}
              />
              <SidebarMenuButton
                icon={Car}
                label="Fleet Readiness"
                active={tab === 'vehicles'}
                badge={vehicles.length}
                onClick={() => setTab('vehicles')}
              />
              <SidebarMenuButton
                icon={FileText}
                label="Vehicle Documents"
                active={tab === 'documents'}
                onClick={() => setTab('documents')}
              />
              <SidebarMenuButton
                icon={ClipboardCheck}
                label="Inspections Log"
                active={tab === 'more'}
                badge={inspections.length}
                onClick={() => setTab('more')}
              />
            </SidebarGroup>
          </SidebarContent>
          <StaffSidebarLinks />
        </Sidebar>

        <SidebarInset className="min-h-screen bg-[#F5F7FB]">
          <header className="sticky top-0 z-20 flex h-15 items-center justify-between border-b border-[#E6ECF5] bg-white/90 px-5 backdrop-blur-md">
            <div className="flex items-center gap-3">
              <SidebarTrigger />
              <div className="h-5 w-px bg-[#E6ECF5]" />
              <span className="text-xs font-bold text-[#0B1F4B]">Staff Operations Desk</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Button variant="outline" size="sm" onClick={() => setQrOpen(true)}>
                <QrCode className="h-3.5 w-3.5" /> QR Lookup
              </Button>
              <NotificationBellButton role="staff" onOpen={() => setNotifOpen(true)} />
            </div>
          </header>
          <main className="flex-1 p-5 lg:p-6">{content}</main>
        </SidebarInset>

        <Modal
          open={qrOpen}
          onClose={() => setQrOpen(false)}
          title="QR Scan & Booking Lookup"
          subtitle="Scan customer pass or enter Booking ID"
        >
          <form onSubmit={handleQrSearch} className="space-y-4">
            <div className="flex h-36 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#1D5BFF]/40 bg-[#EBF1FF]/40 text-center">
              <QrCode className="h-12 w-12 text-[#1D5BFF]" />
              <p className="mt-2 text-xs font-semibold text-[#0B1F4B]">
                Camera ready · Enter Booking ID below
              </p>
            </div>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[#94A3B8]" />
              <Input
                value={qrLookup}
                onChange={(e) => setQrLookup(e.target.value)}
                placeholder="e.g. #YP-4278 or Tahajjud"
                className="pl-10"
              />
            </div>
            <Button type="submit" className="w-full">
              Open Inspection
            </Button>
          </form>
        </Modal>

        <NotificationDrawer open={notifOpen} onClose={() => setNotifOpen(false)} role="staff" />
      </SidebarProvider>
    );
  }

  // Mobile & Phone Frame Mode
  return (
    <div className="flex min-h-screen flex-col bg-[#F5F7FB] md:min-h-0 md:h-full">
      <main className="flex-1 overflow-y-auto px-4 pt-3 pb-24 md:pb-6">{content}</main>

      <nav
        aria-label="Staff navigation"
        className="fixed bottom-0 left-0 right-0 z-40 shrink-0 border-t border-[#E6ECF5] bg-white/95 backdrop-blur-md pb-safe md:static"
      >
        <div className="grid h-16 grid-cols-5 items-center">
          {(
            [
              { id: 'home', label: 'Home', icon: Home },
              { id: 'bookings', label: 'Bookings', icon: CalendarCheck },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={cn(
                  'relative flex h-full flex-col items-center justify-center gap-1',
                  active ? 'text-[#1D5BFF]' : 'text-[#64748B]',
                )}
              >
                {active && (
                  <motion.span
                    layoutId="staff-mobile-tab-bar"
                    className="absolute top-0 h-0.5 w-8 rounded-full bg-[#1D5BFF]"
                  />
                )}
                <Icon className="h-5 w-5" />
                <span className="text-[10px] font-semibold">{item.label}</span>
              </button>
            );
          })}

          <div className="flex items-center justify-center">
            <button
              type="button"
              onClick={() => setQrOpen(true)}
              aria-label="Scan QR or lookup Booking ID"
              className="-mt-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#1D5BFF] text-white shadow-lg shadow-[#1D5BFF]/35 transition-transform hover:bg-[#1648D6] active:scale-95"
            >
              <QrCode className="h-6 w-6" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setTab('vehicles')}
            className={cn(
              'relative flex h-full flex-col items-center justify-center gap-1',
              tab === 'vehicles' ? 'text-[#1D5BFF]' : 'text-[#64748B]',
            )}
          >
            {tab === 'vehicles' && (
              <motion.span
                layoutId="staff-mobile-tab-bar"
                className="absolute top-0 h-0.5 w-8 rounded-full bg-[#1D5BFF]"
              />
            )}
            <Car className="h-5 w-5" />
            <span className="text-[10px] font-semibold">Vehicles</span>
          </button>

          <button
            type="button"
            onClick={() => setTab('more')}
            className={cn(
              'relative flex h-full flex-col items-center justify-center gap-1',
              tab === 'more' || tab === 'documents' ? 'text-[#1D5BFF]' : 'text-[#64748B]',
            )}
          >
            {(tab === 'more' || tab === 'documents') && (
              <motion.span
                layoutId="staff-mobile-tab-bar"
                className="absolute top-0 h-0.5 w-8 rounded-full bg-[#1D5BFF]"
              />
            )}
            <MoreHorizontal className="h-5 w-5" />
            <span className="text-[10px] font-semibold">More</span>
          </button>
        </div>
      </nav>

      <Modal
        open={qrOpen}
        onClose={() => setQrOpen(false)}
        title="QR Scan & Booking Lookup"
        subtitle="Scan customer pass or enter Booking ID"
      >
        <form onSubmit={handleQrSearch} className="space-y-4">
          <div className="flex h-36 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#1D5BFF]/40 bg-[#EBF1FF]/40 text-center">
            <QrCode className="h-12 w-12 text-[#1D5BFF]" />
            <p className="mt-2 text-xs font-semibold text-[#0B1F4B]">
              Camera ready · Tap below to enter ID manually
            </p>
          </div>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[#94A3B8]" />
            <Input
              value={qrLookup}
              onChange={(e) => setQrLookup(e.target.value)}
              placeholder="e.g. #YP-4278 or Tahajjud"
              className="pl-10"
            />
          </div>
          <Button type="submit" className="w-full">
            Open Inspection
          </Button>
        </form>
      </Modal>

      <NotificationDrawer open={notifOpen} onClose={() => setNotifOpen(false)} role="staff" />
    </div>
  );
}
