'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowUpRight,
  BarChart3,
  CalendarCheck,
  Car,
  CheckCircle2,
  ChevronRight,
  Clock,
  Download,
  ExternalLink,
  FileSignature,
  Fuel,
  Gauge,
  LayoutGrid,
  MapPin,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Trash2,
  TrendingUp,
  UserCheck,
  Users,
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { useIsMobile } from '@/hooks/use-mobile';
import { useYpAuth } from '@/components/providers/AppProviders';
import { computeAdminKpis, type ChartTimeRange } from '@/lib/rental-logic';
import { YpLogo } from '@/components/shell/YpLogo';
import {
  NotificationBellButton,
  NotificationDrawer,
} from '@/components/shell/NotificationDrawer';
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
import {
  AdminCommandPalette,
  type CommandTarget,
} from '@/components/ui/command-palette';
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from '@/components/ui/resizable';
import { Button, Card, Input, Label, Switch } from '@/components/ui/primitives';
import { BookingTrendChart, MiniSparkline } from './BookingTrendChart';
import { FleetCrudModal } from './FleetCrudModal';
import { ContractSignaturePad } from './ContractSignaturePad';
import { GpsMapMock } from './GpsMapMock';
import {
  cn,
  downloadCsv,
  formatCurrency,
  formatDateCompact,
  formatMileage,
} from '@/lib/utils';
import type { Booking, BookingStatus, Vehicle } from '@/lib/types';

type AdminView =
  | 'dashboard'
  | 'menu'
  | 'bookings'
  | 'vehicles'
  | 'customers'
  | 'staff'
  | 'gps'
  | 'contracts'
  | 'reports'
  | 'settings';

const NAV_GROUPS: Array<{
  label: string;
  items: Array<{
    id: AdminView;
    title: string;
    subtitle: string;
    icon: React.ComponentType<{ className?: string }>;
    tint: string;
  }>;
}> = [
  {
    label: 'Overview',
    items: [
      {
        id: 'dashboard',
        title: 'Dashboard',
        subtitle: 'Executive KPIs & trends',
        icon: LayoutGrid,
        tint: 'bg-[#EFF6FF] text-[#1D5BFF]',
      },
    ],
  },
  {
    label: 'Operations',
    items: [
      {
        id: 'bookings',
        title: 'Bookings',
        subtitle: 'Manage reservations',
        icon: CalendarCheck,
        tint: 'bg-[#EFF6FF] text-[#1D5BFF]',
      },
      {
        id: 'contracts',
        title: 'Contracts',
        subtitle: 'Rental agreements & signatures',
        icon: FileSignature,
        tint: 'bg-[#EEF2FF] text-[#4F46E5]',
      },
      {
        id: 'customers',
        title: 'Customers',
        subtitle: 'Accounts & history',
        icon: Users,
        tint: 'bg-[#F5F3FF] text-[#6366F1]',
      },
      {
        id: 'staff',
        title: 'Staff',
        subtitle: 'Team, roles & permissions',
        icon: UserCheck,
        tint: 'bg-[#FFFBEB] text-[#D97706]',
      },
    ],
  },
  {
    label: 'Fleet & GPS',
    items: [
      {
        id: 'vehicles',
        title: 'Vehicles',
        subtitle: 'Add, edit & manage fleet',
        icon: Car,
        tint: 'bg-[#ECFDF5] text-[#10B981]',
      },
      {
        id: 'gps',
        title: 'GPS Tracking',
        subtitle: 'Live location & telemetry',
        icon: MapPin,
        tint: 'bg-[#ECFEFF] text-[#0891B2]',
      },
    ],
  },
  {
    label: 'Finance & Settings',
    items: [
      {
        id: 'reports',
        title: 'Reports',
        subtitle: 'Revenue & performance CSV',
        icon: BarChart3,
        tint: 'bg-[#EFF6FF] text-[#1D5BFF]',
      },
      {
        id: 'settings',
        title: 'Settings',
        subtitle: 'App & business config',
        icon: Settings,
        tint: 'bg-[#F1F5F9] text-[#475569]',
      },
    ],
  },
];

const FLAT_MENU_ITEMS = NAV_GROUPS.flatMap((g) => g.items).filter(
  (i) => i.id !== 'dashboard'
);

const STATUS_STYLE: Record<BookingStatus, string> = {
  'Pending Payment': 'bg-amber-50 text-amber-800 border-amber-200',
  'On Hold': 'bg-slate-50 text-slate-700 border-slate-200',
  'Waiting Confirmation': 'bg-sky-50 text-sky-800 border-sky-200',
  Failed: 'bg-red-50 text-red-700 border-red-200',
  Pending: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
  Confirmed: 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]',
  Active: 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]',
  Completed: 'bg-[#F1F5F9] text-[#475569] border-[#E2E8F0]',
  Cancelled: 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]',
};

function SidebarBrandHeader() {
  const { collapsed } = useSidebar();
  return (
    <SidebarHeader>
      {collapsed ? (
        <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-xl bg-[#0B1F4B]">
          <img
            src="/images/yp-mark-white.png"
            alt="YP Auto Rental"
            width={243}
            height={81}
            className="h-7 w-auto object-contain"
          />
        </div>
      ) : (
        <div className="flex items-center gap-2">
          <YpLogo size="sm" />
        </div>
      )}
    </SidebarHeader>
  );
}

function SidebarPortalFooter({ onSwitchWebsite }: { onSwitchWebsite?: () => void }) {
  const { collapsed } = useSidebar();
  return (
    <SidebarFooter className="space-y-1">
      {!collapsed && (
        <p className="px-2 pb-1 text-[10px] font-bold uppercase tracking-[0.08em] text-[#94A3B8]">
          Switch Experience
        </p>
      )}
      <Link
        href="/"
        onClick={onSwitchWebsite}
        title="Customer Website"
        className={cn(
          'flex h-8 items-center gap-2.5 rounded-lg px-2.5 text-xs font-semibold text-[#475569] transition-colors hover:bg-[#F5F7FB] hover:text-[#0B1F4B]',
          collapsed && 'justify-center px-0'
        )}
      >
        <ExternalLink className="h-3.5 w-3.5 shrink-0" />
        {!collapsed && <span className="truncate">Public Website</span>}
      </Link>
      <Link
        href="/staff"
        title="Staff Operations"
        className={cn(
          'flex h-8 items-center gap-2.5 rounded-lg px-2.5 text-xs font-semibold text-[#475569] transition-colors hover:bg-[#F5F7FB] hover:text-[#0B1F4B]',
          collapsed && 'justify-center px-0'
        )}
      >
        <UserCheck className="h-3.5 w-3.5 shrink-0" />
        {!collapsed && <span className="truncate">Staff Operations</span>}
      </Link>
      <Link
        href="/customer?autostart=1&role=customer&view=frame"
        title="Mobile App Frame"
        className={cn(
          'flex h-8 items-center gap-2.5 rounded-lg px-2.5 text-xs font-semibold text-[#475569] transition-colors hover:bg-[#F5F7FB] hover:text-[#0B1F4B]',
          collapsed && 'justify-center px-0'
        )}
      >
        <Car className="h-3.5 w-3.5 shrink-0" />
        {!collapsed && <span className="truncate">Customer Mobile App</span>}
      </Link>
    </SidebarFooter>
  );
}

export function AdminPortal({ forceDesktopShell = false }: { forceDesktopShell?: boolean }) {
  const isMobile = useIsMobile();
  const bookings = useAppStore((s) => s.bookings);
  const vehicles = useAppStore((s) => s.vehicles);
  const customers = useAppStore((s) => s.customers);
  const staffMembers = useAppStore((s) => s.staffMembers);
  const settings = useAppStore((s) => s.settings);
  const viewMode = useAppStore((s) => s.viewMode);
  const saveVehicle = useAppStore((s) => s.saveVehicle);
  const deleteVehicle = useAppStore((s) => s.deleteVehicle);
  const updateBookingStatus = useAppStore((s) => s.updateBookingStatus);
  const assignStaffToBooking = useAppStore((s) => s.assignStaffToBooking);
  const signBookingContract = useAppStore((s) => s.signBookingContract);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const showToast = useAppStore((s) => s.showToast);
  const { clerkConfigured } = useYpAuth();

  const useDesktopExecutive = !isMobile && (forceDesktopShell || viewMode === 'desktop');

  const [view, setView] = useState<AdminView>('dashboard');
  const [range, setRange] = useState<ChartTimeRange>('30D');
  const [chartType, setChartType] = useState<'area' | 'bar'>('area');
  const [chartMetric, setChartMetric] = useState<'revenue' | 'bookings'>('revenue');
  const [commandOpen, setCommandOpen] = useState(false);
  const [crudOpen, setCrudOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);
  const [notifOpen, setNotifOpen] = useState(false);

  // Split-screen workspace selection & filters
  const [bookingQuery, setBookingQuery] = useState('');
  const [bookingStatusFilter, setBookingStatusFilter] = useState<'All' | BookingStatus>('All');
  const [selectedBookingId, setSelectedBookingId] = useState<string>(bookings[0]?.id ?? '');

  const [vehicleQuery, setVehicleQuery] = useState('');
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>(vehicles[0]?.id ?? '');

  const kpis = computeAdminKpis(bookings, vehicles);

  const filteredBookings = useMemo(() => {
    const q = bookingQuery.trim().toLowerCase();
    return bookings.filter((b) => {
      if (bookingStatusFilter !== 'All' && b.status !== bookingStatusFilter) return false;
      if (!q) return true;
      return `${b.id} ${b.vehicleName} ${b.customerName} ${b.pickupLocation}`
        .toLowerCase()
        .includes(q);
    });
  }, [bookings, bookingQuery, bookingStatusFilter]);

  const filteredVehicles = useMemo(() => {
    const q = vehicleQuery.trim().toLowerCase();
    return vehicles.filter((v) => {
      if (!q) return true;
      return `${v.name} ${v.plate} ${v.category} ${v.location}`
        .toLowerCase()
        .includes(q);
    });
  }, [vehicles, vehicleQuery]);

  const selectedBooking: Booking | undefined =
    bookings.find((b) => b.id === selectedBookingId) ?? filteredBookings[0] ?? bookings[0];

  const selectedVehicle: Vehicle | undefined =
    vehicles.find((v) => v.id === selectedVehicleId) ?? filteredVehicles[0] ?? vehicles[0];

  const exportCsvReport = () => {
    downloadCsv(
      'yp-auto-rental-bookings-report.csv',
      ['Booking ID', 'Vehicle', 'Customer', 'Pickup', 'Return', 'Status', 'Inspection', 'Total'],
      bookings.map((b) => [
        b.id,
        b.vehicleName,
        b.customerName,
        b.pickupDate,
        b.returnDate,
        b.status,
        b.inspectionStatus,
        b.totalAmount.toFixed(2),
      ])
    );
    showToast({ title: 'Report CSV exported', variant: 'success' });
  };

  const handleCommandSelect = (target: CommandTarget) => {
    if (target.type === 'view') {
      setView(target.view as AdminView);
    } else if (target.type === 'booking') {
      setSelectedBookingId(target.id);
      setView('bookings');
    } else if (target.type === 'vehicle') {
      setSelectedVehicleId(target.id);
      setView('vehicles');
    } else if (target.type === 'customer') {
      setView('customers');
    }
  };

  const currentPageMeta =
    view === 'dashboard'
      ? { title: 'Dashboard', section: 'Overview' }
      : NAV_GROUPS.flatMap((g) => g.items.map((i) => ({ ...i, section: g.label }))).find(
          (i) => i.id === view
        ) ?? { title: 'Admin Menu', section: 'Overview' };

  // =========================================================================
  // DESKTOP EXECUTIVE CONSOLE (Collapsible Sidebar + Cmd+K + Split Screens)
  // =========================================================================
  if (useDesktopExecutive) {
    return (
      <SidebarProvider>
        <Sidebar>
          <SidebarBrandHeader />
          <SidebarContent>
            {NAV_GROUPS.map((group) => (
              <SidebarGroup key={group.label} label={group.label}>
                {group.items.map((item) => (
                  <SidebarMenuButton
                    key={item.id}
                    icon={item.icon}
                    label={item.title}
                    active={view === item.id}
                    badge={
                      item.id === 'bookings'
                        ? bookings.length
                        : item.id === 'vehicles'
                        ? vehicles.length
                        : undefined
                    }
                    onClick={() => setView(item.id)}
                  />
                ))}
              </SidebarGroup>
            ))}
          </SidebarContent>
          <SidebarPortalFooter />
        </Sidebar>

        <SidebarInset className="min-h-screen bg-[#F5F7FB]">
          {/* Sticky Top Breadcrumb + Search + Actions Header */}
          <header className="sticky top-0 z-20 flex h-15 items-center justify-between gap-4 border-b border-[#E6ECF5] bg-white/90 px-5 backdrop-blur-md">
            <div className="flex min-w-0 items-center gap-3">
              <SidebarTrigger />
              <div className="h-5 w-px bg-[#E6ECF5]" />
              <div className="flex items-center gap-1.5 text-xs">
                <span className="font-medium text-[#64748B]">{currentPageMeta.section}</span>
                <ChevronRight className="h-3.5 w-3.5 text-[#94A3B8]" />
                <span className="font-bold text-[#0B1F4B]">{currentPageMeta.title}</span>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                data-testid="admin-cmdk-trigger"
                onClick={() => setCommandOpen(true)}
                className="flex h-9 w-64 items-center justify-between rounded-xl border border-[#E6ECF5] bg-[#F5F7FB] px-3 text-xs text-[#64748B] transition-colors hover:border-[#CBD5E1] hover:bg-white"
              >
                <span className="flex items-center gap-2">
                  <Search className="h-3.5 w-3.5" />
                  Quick jump...
                </span>
                <kbd className="rounded border border-[#E6ECF5] bg-white px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#64748B]">
                  ⌘K
                </kbd>
              </button>

              <Button variant="outline" size="sm" onClick={exportCsvReport}>
                <Download className="h-3.5 w-3.5" />
                Export CSV
              </Button>

              <NotificationBellButton role="admin" onOpen={() => setNotifOpen(true)} />

              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0B1F4B] text-xs font-extrabold text-white">
                AD
              </div>
            </div>
          </header>

          {/* Main Content Workspace */}
          <main className="flex-1 p-5 lg:p-6">
            {/* EXECUTIVE OVERVIEW DASHBOARD */}
            {view === 'dashboard' && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <h1 className="text-2xl font-extrabold tracking-tight text-[#0B1F4B]">
                      Executive Overview
                    </h1>
                    <p className="mt-0.5 text-sm text-[#64748B]">
                      Live bookings, revenue velocity, and fleet readiness across Miami hubs.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      onClick={() => {
                        setEditingVehicle(null);
                        setCrudOpen(true);
                      }}
                    >
                      <Plus className="h-4 w-4" />
                      Add Vehicle
                    </Button>
                  </div>
                </div>

                {/* 4 KPI Cards with NumberTicker & Mini Sparklines */}
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  <Card data-testid="admin-kpi-revenue" className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-medium text-[#64748B]">Total Revenue</p>
                        <p className="mt-1.5 text-2xl font-extrabold tracking-tight text-[#0B1F4B]">
                          <NumberTicker value={kpis.totalRevenue} prefix="$" />
                        </p>
                      </div>
                      <MiniSparkline
                        id="rev"
                        color="#10B981"
                        points={[18, 22, 20, 26, 29, 34, 38]}
                      />
                    </div>
                    <p className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-[#10B981] tabular-nums">
                      <TrendingUp className="h-3.5 w-3.5" />{kpis.revenueGrowthPercent}% vs prior period
                    </p>
                  </Card>

                  <Card data-testid="admin-kpi-bookings" className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-medium text-[#64748B]">Total Bookings</p>
                        <p className="mt-1.5 text-2xl font-extrabold tracking-tight text-[#0B1F4B]">
                          <NumberTicker value={kpis.totalBookings} />
                        </p>
                      </div>
                      <MiniSparkline
                        id="bkg"
                        color="#1D5BFF"
                        points={[11, 16, 14, 21, 19, 27, 34]}
                      />
                    </div>
                    <p className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-[#1D5BFF] tabular-nums">
                      <TrendingUp className="h-3.5 w-3.5" />{kpis.bookingGrowthPercent}% booking growth
                    </p>
                  </Card>

                  <Card data-testid="admin-kpi-active" className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-medium text-[#64748B]">Active Rentals</p>
                        <p className="mt-1.5 text-2xl font-extrabold tracking-tight text-[#0B1F4B]">
                          <NumberTicker value={kpis.activeRentals} />
                        </p>
                      </div>
                      <MiniSparkline
                        id="act"
                        color="#4F46E5"
                        points={[24, 28, 30, 29, 33, 35, 38]}
                      />
                    </div>
                    <p className="mt-2 text-xs text-[#64748B]">
                      On road with live GPS telemetry
                    </p>
                  </Card>

                  <Card data-testid="admin-kpi-available" className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-medium text-[#64748B]">Available Vehicles</p>
                        <p className="mt-1.5 text-2xl font-extrabold tracking-tight text-[#0B1F4B]">
                          <NumberTicker value={kpis.availableVehicles} />
                        </p>
                      </div>
                      <MiniSparkline
                        id="avl"
                        color="#0891B2"
                        points={[28, 26, 25, 27, 25, 23, 24]}
                      />
                    </div>
                    <p className="mt-2 text-xs text-[#64748B]">
                      Inspected &amp; ready for pickup
                    </p>
                  </Card>
                </div>

                {/* Primary Interactive Trend Chart */}
                <Card className="p-5">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-base font-bold text-[#0B1F4B]">
                        {chartMetric === 'revenue' ? 'Revenue Performance' : 'Booking Volume Trend'}
                      </h2>
                      <p className="text-xs text-[#64748B]">
                        Interactive {range} analytics · Hover points for exact totals
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <div className="inline-flex rounded-xl border border-[#E6ECF5] bg-[#F5F7FB] p-0.5 text-xs">
                        {(['revenue', 'bookings'] as const).map((m) => (
                          <button
                            key={m}
                            type="button"
                            onClick={() => setChartMetric(m)}
                            className={cn(
                              'rounded-lg px-2.5 py-1 font-semibold capitalize transition-all',
                              chartMetric === m
                                ? 'bg-white text-[#0B1F4B] shadow-xs'
                                : 'text-[#64748B] hover:text-[#0F172A]'
                            )}
                          >
                            {m}
                          </button>
                        ))}
                      </div>

                      <div className="inline-flex rounded-xl border border-[#E6ECF5] bg-[#F5F7FB] p-0.5 text-xs">
                        {(['area', 'bar'] as const).map((t) => (
                          <button
                            key={t}
                            type="button"
                            onClick={() => setChartType(t)}
                            className={cn(
                              'rounded-lg px-2.5 py-1 font-semibold capitalize transition-all',
                              chartType === t
                                ? 'bg-white text-[#0B1F4B] shadow-xs'
                                : 'text-[#64748B] hover:text-[#0F172A]'
                            )}
                          >
                            {t}
                          </button>
                        ))}
                      </div>

                      <div className="inline-flex rounded-xl border border-[#E6ECF5] bg-[#F5F7FB] p-0.5 text-xs">
                        {(['7D', '30D', '90D'] as const).map((r) => (
                          <button
                            key={r}
                            type="button"
                            onClick={() => setRange(r)}
                            className={cn(
                              'rounded-lg px-2.5 py-1 font-bold transition-all',
                              range === r
                                ? 'bg-[#1D5BFF] text-white shadow-xs'
                                : 'text-[#64748B] hover:text-[#0F172A]'
                            )}
                          >
                            {r}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <BookingTrendChart
                    bookings={bookings}
                    height={280}
                    range={range}
                    chartType={chartType}
                    metric={chartMetric}
                  />
                </Card>

                {/* Bottom Grid: Recent Reservations + Fleet Quick Status */}
                <div className="grid gap-4 lg:grid-cols-3">
                  <Card className="overflow-hidden lg:col-span-2">
                    <div className="flex items-center justify-between border-b border-[#E6ECF5] px-5 py-3.5">
                      <h2 className="text-sm font-bold text-[#0B1F4B]">Recent Reservations</h2>
                      <button
                        type="button"
                        onClick={() => setView('bookings')}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D5BFF] hover:underline"
                      >
                        Open split workspace
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-[#F8FAFC] text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                          <tr>
                            <th className="px-5 py-2.5">Booking</th>
                            <th className="px-3 py-2.5">Vehicle</th>
                            <th className="px-3 py-2.5">Customer</th>
                            <th className="px-3 py-2.5">Status</th>
                            <th className="px-5 py-2.5 text-right">Total</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E6ECF5]">
                          {bookings.slice(0, 6).map((b) => (
                            <tr
                              key={b.id}
                              onClick={() => {
                                setSelectedBookingId(b.id);
                                setView('bookings');
                              }}
                              className="cursor-pointer transition-colors hover:bg-[#F5F7FB]"
                            >
                              <td className="px-5 py-3 font-mono font-bold text-[#1D5BFF]">{b.id}</td>
                              <td className="px-3 py-3 font-semibold text-[#0F172A]">{b.vehicleName}</td>
                              <td className="px-3 py-3 text-[#475569]">{b.customerName}</td>
                              <td className="px-3 py-3">
                                <span
                                  className={cn(
                                    'inline-flex rounded-md border px-2 py-0.5 text-[10px] font-bold',
                                    STATUS_STYLE[b.status]
                                  )}
                                >
                                  {b.status}
                                </span>
                              </td>
                              <td className="px-5 py-3 text-right font-bold text-[#0B1F4B] tabular-nums">
                                {formatCurrency(b.totalAmount)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </Card>

                  <Card className="p-5">
                    <div className="flex items-center justify-between">
                      <h2 className="text-sm font-bold text-[#0B1F4B]">Fleet Snapshot</h2>
                      <button
                        type="button"
                        onClick={() => setView('vehicles')}
                        className="text-xs font-semibold text-[#1D5BFF] hover:underline"
                      >
                        Manage
                      </button>
                    </div>
                    <div className="mt-4 space-y-3">
                      {vehicles.slice(0, 5).map((v) => (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => {
                            setSelectedVehicleId(v.id);
                            setView('vehicles');
                          }}
                          className="flex w-full items-center gap-3 rounded-xl p-1.5 text-left transition-colors hover:bg-[#F5F7FB]"
                        >
                          <VehicleImage
                            src={v.imageUrl}
                            alt={v.name}
                            category={v.category}
                            className="h-11 w-16 shrink-0 rounded-lg"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-bold text-[#0F172A]">{v.name}</p>
                            <p className="font-mono text-[10px] text-[#64748B]">
                              {v.plate} · {v.category}
                            </p>
                          </div>
                          <span
                            className={cn(
                              'shrink-0 text-[10px] font-bold',
                              v.status === 'Available'
                                ? 'text-[#10B981]'
                                : v.status === 'Maintenance'
                                ? 'text-[#EF4444]'
                                : 'text-[#1D5BFF]'
                            )}
                          >
                            {v.status}
                          </span>
                        </button>
                      ))}
                    </div>
                  </Card>
                </div>
              </div>
            )}

            {/* RESIZABLE SPLIT-SCREEN: BOOKINGS */}
            {view === 'bookings' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h1 className="text-xl font-extrabold text-[#0B1F4B]">
                      Bookings Workspace
                    </h1>
                    <p className="text-xs text-[#64748B]">
                      Drag the divider to resize between reservation list and live inspector.
                    </p>
                  </div>
                  <Button variant="outline" size="sm" onClick={exportCsvReport}>
                    <Download className="h-3.5 w-3.5" /> Export CSV
                  </Button>
                </div>

                <div className="h-[calc(100vh-195px)] min-h-[540px] overflow-hidden rounded-2xl border border-[#E6ECF5] bg-white shadow-xs">
                  <ResizablePanelGroup orientation="horizontal">
                    <ResizablePanel defaultSize="56%" minSize="34%">
                      <div className="flex h-full flex-col">
                        <div className="flex flex-wrap items-center gap-2 border-b border-[#E6ECF5] p-3">
                          <div className="relative flex-1 min-w-[180px]">
                            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#94A3B8]" />
                            <input
                              value={bookingQuery}
                              onChange={(e) => setBookingQuery(e.target.value)}
                              placeholder="Filter ID, vehicle, customer..."
                              className="h-9 w-full rounded-lg border border-[#E6ECF5] bg-[#F5F7FB] pl-9 pr-3 text-xs outline-none focus:border-[#1D5BFF] focus:bg-white"
                            />
                          </div>
                          <select
                            value={bookingStatusFilter}
                            onChange={(e) =>
                              setBookingStatusFilter(e.target.value as 'All' | BookingStatus)
                            }
                            aria-label="Filter bookings by status"
                            className="h-9 rounded-lg border border-[#E6ECF5] bg-white px-2.5 text-xs font-semibold outline-none"
                          >
                            <option value="All">All Status</option>
                            <option value="Pending">Pending</option>
                            <option value="Confirmed">Confirmed</option>
                            <option value="Active">Active</option>
                            <option value="Completed">Completed</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        </div>

                        <div className="flex-1 overflow-y-auto">
                          <table className="w-full text-left text-xs">
                            <thead className="sticky top-0 bg-[#F8FAFC] text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                              <tr>
                                <th className="px-4 py-2.5">ID</th>
                                <th className="px-3 py-2.5">Vehicle / Renter</th>
                                <th className="px-3 py-2.5">Dates</th>
                                <th className="px-3 py-2.5">Status</th>
                                <th className="px-4 py-2.5 text-right">Total</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[#E6ECF5]">
                              {filteredBookings.map((b) => {
                                const active = selectedBooking?.id === b.id;
                                return (
                                  <tr
                                    key={b.id}
                                    onClick={() => setSelectedBookingId(b.id)}
                                    className={cn(
                                      'cursor-pointer transition-colors',
                                      active ? 'bg-[#EBF1FF]/70' : 'hover:bg-[#F8FAFC]'
                                    )}
                                  >
                                    <td className="px-4 py-3 font-mono font-bold text-[#1D5BFF]">
                                      {b.id}
                                    </td>
                                    <td className="px-3 py-3">
                                      <p className="font-bold text-[#0F172A]">{b.vehicleName}</p>
                                      <p className="text-[11px] text-[#64748B]">{b.customerName}</p>
                                    </td>
                                    <td className="px-3 py-3 whitespace-nowrap text-[#475569] tabular-nums">
                                      {formatDateCompact(b.pickupDate)} – {formatDateCompact(b.returnDate)}
                                    </td>
                                    <td className="px-3 py-3">
                                      <span
                                        className={cn(
                                          'inline-flex rounded-md border px-2 py-0.5 text-[10px] font-bold',
                                          STATUS_STYLE[b.status]
                                        )}
                                      >
                                        {b.status}
                                      </span>
                                    </td>
                                    <td className="px-4 py-3 text-right font-bold text-[#0B1F4B] tabular-nums">
                                      {formatCurrency(b.totalAmount)}
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </ResizablePanel>

                    <ResizableHandle />

                    <ResizablePanel defaultSize="44%" minSize="28%">
                      <div className="h-full overflow-y-auto bg-[#FAFCFF] p-5">
                        {selectedBooking ? (
                          <div className="space-y-4">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <p className="font-mono text-xs font-bold text-[#1D5BFF]">
                                  {selectedBooking.id}
                                </p>
                                <h2 className="text-lg font-extrabold text-[#0B1F4B]">
                                  {selectedBooking.vehicleName}
                                </h2>
                                <p className="text-xs text-[#64748B]">
                                  {selectedBooking.customerName} · {selectedBooking.pickupLocation}
                                </p>
                              </div>
                              <p className="text-lg font-extrabold text-[#0B1F4B] tabular-nums">
                                {formatCurrency(selectedBooking.totalAmount)}
                              </p>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                              <div>
                                <Label htmlFor="insp-status">Reservation Status</Label>
                                <select
                                  id="insp-status"
                                  value={selectedBooking.status}
                                  onChange={(e) => {
                                    updateBookingStatus(
                                      selectedBooking.id,
                                      e.target.value as BookingStatus
                                    );
                                    showToast({
                                      title: `${selectedBooking.id} updated`,
                                      description: `Status set to ${e.target.value}.`,
                                      variant: 'success',
                                    });
                                  }}
                                  className="mt-1 h-10 w-full rounded-xl border border-[#E6ECF5] bg-white px-3 text-xs font-semibold outline-none focus:border-[#1D5BFF]"
                                >
                                  {(
                                    ['Pending', 'Confirmed', 'Active', 'Completed', 'Cancelled'] as const
                                  ).map((st) => (
                                    <option key={st} value={st}>
                                      {st}
                                    </option>
                                  ))}
                                </select>
                              </div>

                              <div>
                                <Label htmlFor="insp-staff">Assigned Staff</Label>
                                <select
                                  id="insp-staff"
                                  value={
                                    selectedBooking.assignedStaff ?? staffMembers[0]?.name ?? ''
                                  }
                                  onChange={(e) => {
                                    assignStaffToBooking(selectedBooking.id, e.target.value);
                                    showToast({
                                      title: `Assigned ${e.target.value}`,
                                      variant: 'info',
                                    });
                                  }}
                                  className="mt-1 h-10 w-full rounded-xl border border-[#E6ECF5] bg-white px-3 text-xs font-semibold outline-none focus:border-[#1D5BFF]"
                                >
                                  {staffMembers.map((stf) => (
                                    <option key={stf.id} value={stf.name}>
                                      {stf.name}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            </div>

                            {/* Timeline */}
                            <div className="rounded-xl border border-[#E6ECF5] bg-white p-4 space-y-2.5 text-xs">
                              <p className="font-bold text-[#0B1F4B]">Reservation Timeline</p>
                              <div className="flex items-center gap-2 text-[#334155]">
                                <CheckCircle2 className="h-4 w-4 text-[#10B981]" />
                                <span>Booking created · {selectedBooking.paymentMethod}</span>
                              </div>
                              <div className="flex items-center gap-2 text-[#334155]">
                                <Clock className="h-4 w-4 text-[#1D5BFF]" />
                                <span>
                                  Pickup {formatDateCompact(selectedBooking.pickupDate)} at{' '}
                                  {selectedBooking.pickupTime}
                                </span>
                              </div>
                              <div className="flex items-center gap-2 text-[#334155]">
                                <CheckCircle2
                                  className={cn(
                                    'h-4 w-4',
                                    selectedBooking.inspectionStatus === 'Completed'
                                      ? 'text-[#10B981]'
                                      : 'text-[#CBD5E1]'
                                  )}
                                />
                                <span>
                                  Inspection: <strong>{selectedBooking.inspectionStatus}</strong>
                                  {selectedBooking.inspectionCondition
                                    ? ` (${selectedBooking.inspectionCondition})`
                                    : ''}
                                </span>
                              </div>
                            </div>

                            <ContractSignaturePad
                              key={selectedBooking.id}
                              booking={selectedBooking}
                              onSaveSignature={(dataUrl) => {
                                signBookingContract(selectedBooking.id, dataUrl);
                                showToast({
                                  title: `Contract ${selectedBooking.id} signed`,
                                  variant: 'success',
                                });
                              }}
                            />
                          </div>
                        ) : (
                          <p className="text-sm text-[#64748B]">Select a reservation to inspect.</p>
                        )}
                      </div>
                    </ResizablePanel>
                  </ResizablePanelGroup>
                </div>
              </div>
            )}

            {/* RESIZABLE SPLIT-SCREEN: VEHICLES */}
            {view === 'vehicles' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h1 className="text-xl font-extrabold text-[#0B1F4B]">Fleet Workspace</h1>
                    <p className="text-xs text-[#64748B]">
                      Manage vehicle pricing, availability, documents, and studio listings.
                    </p>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => {
                      setEditingVehicle(null);
                      setCrudOpen(true);
                    }}
                  >
                    <Plus className="h-4 w-4" /> Add Vehicle
                  </Button>
                </div>

                <div className="h-[calc(100vh-195px)] min-h-[540px] overflow-hidden rounded-2xl border border-[#E6ECF5] bg-white shadow-xs">
                  <ResizablePanelGroup orientation="horizontal">
                    <ResizablePanel defaultSize="54%" minSize="34%">
                      <div className="flex h-full flex-col">
                        <div className="border-b border-[#E6ECF5] p-3">
                          <div className="relative">
                            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#94A3B8]" />
                            <input
                              value={vehicleQuery}
                              onChange={(e) => setVehicleQuery(e.target.value)}
                              placeholder="Search model, plate, category..."
                              className="h-9 w-full rounded-lg border border-[#E6ECF5] bg-[#F5F7FB] pl-9 pr-3 text-xs outline-none focus:border-[#1D5BFF] focus:bg-white"
                            />
                          </div>
                        </div>

                        <div className="flex-1 overflow-y-auto divide-y divide-[#E6ECF5]">
                          {filteredVehicles.map((v) => {
                            const active = selectedVehicle?.id === v.id;
                            return (
                              <button
                                key={v.id}
                                type="button"
                                onClick={() => setSelectedVehicleId(v.id)}
                                className={cn(
                                  'flex w-full items-center gap-3.5 px-4 py-3 text-left transition-colors',
                                  active ? 'bg-[#EBF1FF]/70' : 'hover:bg-[#F8FAFC]'
                                )}
                              >
                                <VehicleImage
                                  src={v.imageUrl}
                                  alt={v.name}
                                  category={v.category}
                                  className="h-14 w-22 shrink-0 rounded-xl"
                                />
                                <div className="min-w-0 flex-1">
                                  <p className="truncate text-sm font-bold text-[#0F172A]">
                                    {v.name}
                                  </p>
                                  <p className="font-mono text-[11px] text-[#64748B]">
                                    {v.plate} · {v.category} · {v.year}
                                  </p>
                                </div>
                                <div className="text-right shrink-0">
                                  <p className="text-sm font-extrabold text-[#0B1F4B] tabular-nums">
                                    {formatCurrency(v.weeklyPrice, false)}/wk
                                  </p>
                                  <p
                                    className={cn(
                                      'text-[11px] font-bold',
                                      v.status === 'Available'
                                        ? 'text-[#10B981]'
                                        : v.status === 'Maintenance'
                                        ? 'text-[#EF4444]'
                                        : 'text-[#1D5BFF]'
                                    )}
                                  >
                                    {v.status}
                                  </p>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </ResizablePanel>

                    <ResizableHandle />

                    <ResizablePanel defaultSize="46%" minSize="30%">
                      <div className="h-full overflow-y-auto bg-[#FAFCFF] p-5">
                        {selectedVehicle ? (
                          <div className="space-y-4">
                            <VehicleImage
                              src={selectedVehicle.imageUrl}
                              alt={selectedVehicle.name}
                              category={selectedVehicle.category}
                              className="h-52 w-full rounded-2xl"
                            />
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <h2 className="text-xl font-extrabold text-[#0B1F4B]">
                                  {selectedVehicle.name}
                                </h2>
                                <p className="text-xs text-[#64748B]">
                                  {selectedVehicle.year} · {selectedVehicle.category} ·{' '}
                                  <span className="font-mono">{selectedVehicle.plate}</span>
                                </p>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => {
                                    setEditingVehicle(selectedVehicle);
                                    setCrudOpen(true);
                                  }}
                                >
                                  <Pencil className="h-3.5 w-3.5" /> Edit
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => {
                                    deleteVehicle(selectedVehicle.id);
                                    showToast({
                                      title: `Removed ${selectedVehicle.name}`,
                                      variant: 'info',
                                    });
                                  }}
                                >
                                  <Trash2 className="h-3.5 w-3.5 text-[#EF4444]" />
                                </Button>
                              </div>
                            </div>

                            <div className="grid grid-cols-3 gap-2.5 text-center">
                              <div className="rounded-xl border border-[#E6ECF5] bg-white p-3">
                                <Gauge className="mx-auto h-4 w-4 text-[#1D5BFF]" />
                                <p className="mt-1 text-xs font-bold text-[#0F172A] tabular-nums">
                                  {formatMileage(selectedVehicle.mileage)}
                                </p>
                                <p className="text-[10px] text-[#64748B]">Odometer</p>
                              </div>
                              <div className="rounded-xl border border-[#E6ECF5] bg-white p-3">
                                <Fuel className="mx-auto h-4 w-4 text-[#10B981]" />
                                <p className="mt-1 text-xs font-bold text-[#0F172A]">
                                  {selectedVehicle.mpg} MPG
                                </p>
                                <p className="text-[10px] text-[#64748B]">{selectedVehicle.fuel}</p>
                              </div>
                              <div className="rounded-xl border border-[#E6ECF5] bg-white p-3">
                                <MapPin className="mx-auto h-4 w-4 text-[#0891B2]" />
                                <p className="mt-1 text-xs font-bold text-[#0F172A] truncate">
                                  {selectedVehicle.location}
                                </p>
                                <p className="text-[10px] text-[#64748B]">Home Hub</p>
                              </div>
                            </div>

                            <div className="rounded-xl border border-[#E6ECF5] bg-white p-4 space-y-2 text-xs">
                              <p className="font-bold text-[#0B1F4B]">Documents &amp; Compliance</p>
                              <div className="flex justify-between">
                                <span className="text-[#64748B]">VIN</span>
                                <span className="font-mono font-semibold text-[#0F172A]">
                                  {selectedVehicle.vin}
                                </span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-[#64748B]">Registration Expiry</span>
                                <span className="font-semibold text-[#0F172A] tabular-nums">
                                  {selectedVehicle.documents.registrationExpiry}
                                </span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-[#64748B]">Insurance Expiry</span>
                                <span className="font-semibold text-[#0F172A] tabular-nums">
                                  {selectedVehicle.documents.insuranceExpiry}
                                </span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-[#64748B]">Last Service</span>
                                <span className="font-semibold text-[#0F172A] tabular-nums">
                                  {selectedVehicle.documents.lastServiceDate}
                                </span>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <p className="text-sm text-[#64748B]">Select a vehicle to inspect.</p>
                        )}
                      </div>
                    </ResizablePanel>
                  </ResizablePanelGroup>
                </div>
              </div>
            )}

            {/* RESIZABLE SPLIT-SCREEN: GPS TRACKING */}
            {view === 'gps' && (
              <div className="space-y-4">
                <div>
                  <h1 className="text-xl font-extrabold text-[#0B1F4B]">Live GPS Telemetry</h1>
                  <p className="text-xs text-[#64748B]">
                    Track every vehicle across Miami hubs in real time.
                  </p>
                </div>
                <div className="h-[calc(100vh-195px)] min-h-[540px] overflow-hidden rounded-2xl border border-[#E6ECF5] bg-white shadow-xs">
                  <ResizablePanelGroup orientation="horizontal">
                    <ResizablePanel defaultSize="36%" minSize="24%">
                      <div className="h-full overflow-y-auto divide-y divide-[#E6ECF5]">
                        {vehicles.map((v) => (
                          <button
                            key={v.id}
                            type="button"
                            onClick={() => setSelectedVehicleId(v.id)}
                            className={cn(
                              'flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors',
                              selectedVehicle?.id === v.id
                                ? 'bg-[#EBF1FF]/70'
                                : 'hover:bg-[#F8FAFC]'
                            )}
                          >
                            <div className="min-w-0">
                              <p className="truncate text-sm font-bold text-[#0F172A]">{v.name}</p>
                              <p className="truncate text-[11px] text-[#64748B]">
                                {v.gps.address}
                              </p>
                            </div>
                            <span className="shrink-0 font-mono text-xs font-bold text-[#1D5BFF] tabular-nums">
                              {v.gps.speedMph} mph
                            </span>
                          </button>
                        ))}
                      </div>
                    </ResizablePanel>
                    <ResizableHandle />
                    <ResizablePanel defaultSize="64%" minSize="40%">
                      <div className="h-full overflow-y-auto p-4">
                        <GpsMapMock vehicles={vehicles} />
                      </div>
                    </ResizablePanel>
                  </ResizablePanelGroup>
                </div>
              </div>
            )}

            {/* CUSTOMERS */}
            {view === 'customers' && (
              <div className="space-y-4">
                <h1 className="text-xl font-extrabold text-[#0B1F4B]">Customers Directory</h1>
                <Card className="overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#F8FAFC] text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                      <tr>
                        <th className="px-5 py-3">Customer</th>
                        <th className="px-4 py-3">Email</th>
                        <th className="px-4 py-3">KYC Status</th>
                        <th className="px-4 py-3 text-right">Rentals</th>
                        <th className="px-5 py-3 text-right">Lifetime Spend</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E6ECF5]">
                      {customers.map((c) => (
                        <tr key={c.id} className="hover:bg-[#F8FAFC]">
                          <td className="px-5 py-3.5 font-bold text-[#0F172A]">{c.name}</td>
                          <td className="px-4 py-3.5 text-[#475569]">{c.email}</td>
                          <td className="px-4 py-3.5">
                            <span
                              className={cn(
                                'font-bold',
                                c.verified ? 'text-[#10B981]' : 'text-[#F59E0B]'
                              )}
                            >
                              {c.verified ? 'License Verified' : 'Pending KYC'}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-right font-semibold tabular-nums">
                            {c.totalRentals}
                          </td>
                          <td className="px-5 py-3.5 text-right font-extrabold text-[#0B1F4B] tabular-nums">
                            {formatCurrency(c.lifetimeSpend, false)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </Card>
              </div>
            )}

            {/* STAFF */}
            {view === 'staff' && (
              <div className="space-y-4">
                <h1 className="text-xl font-extrabold text-[#0B1F4B]">Staff Team &amp; Permissions</h1>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {staffMembers.map((stf) => (
                    <Card key={stf.id} className="p-5 space-y-2">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-bold text-[#0F172A]">{stf.name}</p>
                        <span
                          className={cn(
                            'text-xs font-bold',
                            stf.status === 'On Duty' ? 'text-[#10B981]' : 'text-[#64748B]'
                          )}
                        >
                          {stf.status}
                        </span>
                      </div>
                      <p className="text-xs text-[#64748B]">
                        {stf.roleTitle} · {stf.department}
                      </p>
                      <p className="text-xs text-[#475569]">
                        Permissions: <strong>{stf.permissions.join(', ')}</strong>
                      </p>
                      <p className="text-xs text-[#64748B] tabular-nums">
                        {stf.activeTasks} active tasks assigned
                      </p>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {/* CONTRACTS */}
            {view === 'contracts' && (
              <div className="space-y-4">
                <h1 className="text-xl font-extrabold text-[#0B1F4B]">Digital Contracts</h1>
                <div className="grid gap-4 lg:grid-cols-2">
                  {bookings.map((b) => (
                    <ContractSignaturePad
                      key={b.id}
                      booking={b}
                      onSaveSignature={(dataUrl) => {
                        signBookingContract(b.id, dataUrl);
                        showToast({ title: `Contract ${b.id} signed`, variant: 'success' });
                      }}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* REPORTS */}
            {view === 'reports' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h1 className="text-xl font-extrabold text-[#0B1F4B]">
                    Revenue &amp; Utilization Reports
                  </h1>
                  <Button size="sm" onClick={exportCsvReport}>
                    <Download className="h-4 w-4" /> Export Bookings CSV
                  </Button>
                </div>
                <Card className="p-5">
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-sm font-bold text-[#0F172A]">
                      {range} Revenue vs Bookings
                    </h2>
                    <div className="inline-flex rounded-xl border border-[#E6ECF5] bg-[#F5F7FB] p-0.5 text-xs">
                      {(['7D', '30D', '90D'] as const).map((r) => (
                        <button
                          key={r}
                          type="button"
                          onClick={() => setRange(r)}
                          className={cn(
                            'rounded-lg px-2.5 py-1 font-bold',
                            range === r ? 'bg-[#1D5BFF] text-white' : 'text-[#64748B]'
                          )}
                        >
                          {r}
                        </button>
                      ))}
                    </div>
                  </div>
                  <BookingTrendChart
                    bookings={bookings}
                    height={260}
                    range={range}
                    chartType="bar"
                    metric="revenue"
                  />
                </Card>
                <Card className="grid divide-y divide-[#E6ECF5] p-5 sm:grid-cols-3 sm:divide-y-0 sm:divide-x">
                  <div className="py-2 sm:pr-5">
                    <p className="text-xs text-[#64748B]">Gross Revenue</p>
                    <p className="mt-1 text-2xl font-extrabold text-[#0B1F4B] tabular-nums">
                      {formatCurrency(kpis.totalRevenue)}
                    </p>
                  </div>
                  <div className="py-2 sm:px-5">
                    <p className="text-xs text-[#64748B]">Total Fleet Vehicles</p>
                    <p className="mt-1 text-2xl font-extrabold text-[#0B1F4B] tabular-nums">
                      {vehicles.length}
                    </p>
                  </div>
                  <div className="py-2 sm:pl-5">
                    <p className="text-xs text-[#64748B]">Availability Rate</p>
                    <p className="mt-1 text-2xl font-extrabold text-[#10B981] tabular-nums">
                      {vehicles.length > 0
                        ? `${Math.round(
                            (vehicles.filter((v) => v.status === 'Available').length /
                              vehicles.length) *
                              100
                          )}%`
                        : '0%'}
                    </p>
                  </div>
                </Card>
              </div>
            )}

            {/* SETTINGS */}
            {view === 'settings' && (
              <div className="max-w-2xl space-y-4">
                <h1 className="text-xl font-extrabold text-[#0B1F4B]">Workspace Settings</h1>
                <Card className="p-5 space-y-4">
                  <div>
                    <Label htmlFor="set-biz">Business Name</Label>
                    <Input
                      id="set-biz"
                      value={settings.businessName}
                      onChange={(e) => updateSettings({ businessName: e.target.value })}
                      className="mt-1"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label htmlFor="set-tax">Tax Rate (%)</Label>
                      <Input
                        id="set-tax"
                        type="number"
                        value={settings.taxRatePercent}
                        onChange={(e) =>
                          updateSettings({ taxRatePercent: Number(e.target.value) || 0 })
                        }
                        className="mt-1 tabular-nums"
                      />
                    </div>
                    <div>
                      <Label htmlFor="set-min">Min Rental Days</Label>
                      <Input
                        id="set-min"
                        type="number"
                        value={settings.minimumRentalDays}
                        onChange={(e) =>
                          updateSettings({ minimumRentalDays: Number(e.target.value) || 1 })
                        }
                        className="mt-1 tabular-nums"
                      />
                    </div>
                  </div>
                  <div className="flex items-center justify-between border-t border-[#E6ECF5] pt-3">
                    <div>
                      <p className="text-xs font-bold text-[#0F172A]">Auto-Assign Staff</p>
                      <p className="text-[11px] text-[#64748B]">Route new bookings automatically</p>
                    </div>
                    <Switch
                      checked={settings.autoAssignStaff}
                      onCheckedChange={(checked) => updateSettings({ autoAssignStaff: checked })}
                      label="Toggle auto-assign staff"
                    />
                  </div>
                  <div className="flex items-center justify-between border-t border-[#E6ECF5] pt-3">
                    <div>
                      <p className="text-xs font-bold text-[#0F172A]">SMS Notifications</p>
                      <p className="text-[11px] text-[#64748B]">Send pickup reminders to renters</p>
                    </div>
                    <Switch
                      checked={settings.smsNotifications}
                      onCheckedChange={(checked) => updateSettings({ smsNotifications: checked })}
                      label="Toggle SMS notifications"
                    />
                  </div>
                </Card>

                <Card className="p-5 space-y-2 text-xs">
                  <div className="flex items-center gap-2 font-bold text-[#0B1F4B]">
                    <ShieldCheck className="h-4 w-4 text-[#1D5BFF]" />
                    Runtime &amp; Integration Mode
                  </div>
                  <p className="text-[#475569]">
                    Authentication:{' '}
                    <strong>{clerkConfigured ? 'Clerk Active' : 'Instant Demo Mode'}</strong>
                  </p>
                  <p className="text-[#475569]">
                    Data Repository: <strong>Zustand Persisted Store (v2)</strong>
                  </p>
                  <p className="text-[#475569]">
                    Build Target: <strong>Static export (out/) · Web &amp; Tauri v2 Mobile</strong>
                  </p>
                </Card>
              </div>
            )}
          </main>
        </SidebarInset>

        <AdminCommandPalette
          open={commandOpen}
          onOpenChange={setCommandOpen}
          onSelect={handleCommandSelect}
        />

        <FleetCrudModal
          open={crudOpen}
          onClose={() => setCrudOpen(false)}
          initialVehicle={editingVehicle}
          onSave={(vehicle) => {
            saveVehicle(vehicle);
            setSelectedVehicleId(vehicle.id);
            showToast({
              title: editingVehicle ? `Updated ${vehicle.name}` : `Added ${vehicle.name}`,
              description: 'Synced immediately with Customer Fleet & Website.',
              variant: 'success',
            });
          }}
        />

        <NotificationDrawer
          open={notifOpen}
          onClose={() => setNotifOpen(false)}
          role="admin"
        />
      </SidebarProvider>
    );
  }

  // =========================================================================
  // MOBILE & PHONE PREVIEW FRAME MODE (Matches attached Admin Mobile Mockup)
  // =========================================================================
  return (
    <div className="flex min-h-screen flex-col bg-[#F5F7FB] md:min-h-0 md:h-full">
      <main className="min-w-0 flex-1 overflow-y-auto px-4 pt-3 pb-24 md:pb-6">
        {view !== 'dashboard' && view !== 'menu' && (
          <div className="mb-4 flex items-center gap-3">
            <button
              type="button"
              onClick={() => setView('menu')}
              aria-label="Back to admin menu"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E6ECF5] bg-white text-[#0F172A]"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <h1 className="text-lg font-extrabold text-[#0B1F4B]">
              {FLAT_MENU_ITEMS.find((i) => i.id === view)?.title}
            </h1>
          </div>
        )}

        {view === 'dashboard' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <YpLogo size="sm" />
              <NotificationBellButton role="admin" onOpen={() => setNotifOpen(true)} />
            </div>

            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#0B1F4B] text-sm font-extrabold text-white">
                  AD
                </div>
                <div>
                  <h1 className="text-lg font-extrabold text-[#0B1F4B]">Welcome, Admin</h1>
                  <p className="text-xs text-[#64748B]">Business Overview</p>
                </div>
              </div>
              <select
                value={range}
                onChange={(e) => setRange(e.target.value as ChartTimeRange)}
                aria-label="Select timeframe"
                className="h-9 rounded-xl border border-[#E6ECF5] bg-white px-2.5 text-xs font-semibold text-[#0F172A] outline-none"
              >
                <option value="7D">7 Days</option>
                <option value="30D">This Month</option>
                <option value="90D">Quarter</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Card data-testid="admin-kpi-revenue" className="p-3.5">
                <p className="text-[11px] font-medium text-[#64748B]">Total Revenue</p>
                <p className="mt-1 text-xl font-extrabold text-[#0B1F4B] tabular-nums">
                  {formatCurrency(kpis.totalRevenue, false)}
                </p>
                <p className="mt-1 inline-flex items-center gap-0.5 text-[11px] font-bold text-[#10B981] tabular-nums">
                  <TrendingUp className="h-3 w-3" />{kpis.revenueGrowthPercent}%
                </p>
              </Card>

              <Card data-testid="admin-kpi-bookings" className="p-3.5">
                <p className="text-[11px] font-medium text-[#64748B]">Total Bookings</p>
                <p className="mt-1 text-xl font-extrabold text-[#0B1F4B] tabular-nums">
                  {kpis.totalBookings}
                </p>
                <p className="mt-1 inline-flex items-center gap-0.5 text-[11px] font-bold text-[#10B981] tabular-nums">
                  <TrendingUp className="h-3 w-3" />{kpis.bookingGrowthPercent}%
                </p>
              </Card>

              <Card data-testid="admin-kpi-active" className="p-3.5">
                <p className="text-[11px] font-medium text-[#64748B]">Active Rentals</p>
                <p className="mt-1 text-xl font-extrabold text-[#0B1F4B] tabular-nums">
                  {kpis.activeRentals}
                </p>
                <p className="mt-1 text-[11px] text-[#64748B]">Live trips</p>
              </Card>

              <Card data-testid="admin-kpi-available" className="p-3.5">
                <p className="text-[11px] font-medium text-[#64748B]">Available Vehicles</p>
                <p className="mt-1 text-xl font-extrabold text-[#0B1F4B] tabular-nums">
                  {kpis.availableVehicles}
                </p>
                <p className="mt-1 text-[11px] text-[#64748B]">Ready to book</p>
              </Card>
            </div>

            <Card className="p-4">
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-bold text-[#0F172A]">Booking Trend</h2>
                  <p className="text-[11px] text-[#64748B]">{range} overview</p>
                </div>
                <Button variant="outline" size="sm" onClick={exportCsvReport}>
                  <Download className="h-3.5 w-3.5" /> CSV
                </Button>
              </div>
              <BookingTrendChart bookings={bookings} height={185} range={range} metric="bookings" />
            </Card>
          </div>
        )}

        {view === 'menu' && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setView('dashboard')}
                aria-label="Back to dashboard"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E6ECF5] bg-white text-[#0F172A]"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <h1 className="text-lg font-extrabold text-[#0B1F4B]">Admin Menu</h1>
            </div>

            <Card className="divide-y divide-[#E6ECF5] overflow-hidden">
              {FLAT_MENU_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setView(item.id)}
                    className="flex w-full items-center gap-3.5 px-4 py-3 text-left transition-colors hover:bg-[#F8FAFC]"
                  >
                    <div
                      className={cn(
                        'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
                        item.tint
                      )}
                    >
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

        {view === 'bookings' && (
          <div className="space-y-3">
            {bookings.map((b) => (
              <Card key={b.id} className="p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-mono text-xs font-bold text-[#1D5BFF]">{b.id}</p>
                    <h2 className="text-sm font-bold text-[#0F172A]">{b.vehicleName}</h2>
                    <p className="text-xs text-[#64748B]">{b.customerName}</p>
                  </div>
                  <p className="text-sm font-extrabold text-[#0B1F4B] tabular-nums">
                    {formatCurrency(b.totalAmount)}
                  </p>
                </div>
                <select
                  value={b.status}
                  aria-label={`Status for ${b.id}`}
                  onChange={(e) => updateBookingStatus(b.id, e.target.value as BookingStatus)}
                  className="h-9 w-full rounded-lg border border-[#E6ECF5] bg-white px-2.5 text-xs font-semibold outline-none"
                >
                  {(['Pending', 'Confirmed', 'Active', 'Completed', 'Cancelled'] as const).map(
                    (st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    )
                  )}
                </select>
              </Card>
            ))}
          </div>
        )}

        {view === 'vehicles' && (
          <div className="space-y-3">
            <Button
              size="sm"
              className="w-full"
              onClick={() => {
                setEditingVehicle(null);
                setCrudOpen(true);
              }}
            >
              <Plus className="h-4 w-4" /> Add Vehicle
            </Button>
            {vehicles.map((v) => (
              <Card key={v.id} className="overflow-hidden">
                <VehicleImage
                  src={v.imageUrl}
                  alt={v.name}
                  category={v.category}
                  className="h-32 w-full"
                />
                <div className="flex items-center justify-between p-3.5">
                  <div>
                    <h2 className="text-sm font-bold text-[#0F172A]">{v.name}</h2>
                    <p className="font-mono text-[11px] text-[#64748B]">
                      {v.plate} · {formatCurrency(v.weeklyPrice)}/wk
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingVehicle(v);
                        setCrudOpen(true);
                      }}
                      aria-label={`Edit ${v.name}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E6ECF5]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteVehicle(v.id)}
                      aria-label={`Delete ${v.name}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E6ECF5] text-[#EF4444]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

        {view === 'customers' && (
          <div className="space-y-3">
            {customers.map((c) => (
              <Card key={c.id} className="flex items-center justify-between p-4">
                <div>
                  <p className="text-sm font-bold text-[#0F172A]">{c.name}</p>
                  <p className="text-xs text-[#64748B]">{c.email}</p>
                </div>
                <p className="text-sm font-extrabold text-[#0B1F4B] tabular-nums">
                  {formatCurrency(c.lifetimeSpend, false)}
                </p>
              </Card>
            ))}
          </div>
        )}

        {view === 'staff' && (
          <div className="space-y-3">
            {staffMembers.map((stf) => (
              <Card key={stf.id} className="p-4">
                <p className="text-sm font-bold text-[#0F172A]">{stf.name}</p>
                <p className="text-xs text-[#64748B]">
                  {stf.roleTitle} · {stf.status}
                </p>
              </Card>
            ))}
          </div>
        )}

        {view === 'gps' && <GpsMapMock vehicles={vehicles} />}

        {view === 'contracts' && (
          <div className="space-y-3">
            {bookings.map((b) => (
              <ContractSignaturePad
                key={b.id}
                booking={b}
                onSaveSignature={(dataUrl) => signBookingContract(b.id, dataUrl)}
              />
            ))}
          </div>
        )}

        {view === 'reports' && (
          <Card className="p-4 space-y-3">
            <Button size="sm" className="w-full" onClick={exportCsvReport}>
              <Download className="h-4 w-4" /> Export Bookings CSV
            </Button>
            <BookingTrendChart bookings={bookings} height={200} range={range} metric="bookings" />
          </Card>
        )}

        {view === 'settings' && (
          <Card className="p-4 space-y-3">
            <Label htmlFor="mob-biz">Business Name</Label>
            <Input
              id="mob-biz"
              value={settings.businessName}
              onChange={(e) => updateSettings({ businessName: e.target.value })}
            />
          </Card>
        )}
      </main>

      {/* Mobile Bottom Navigation with layoutId active indicator */}
      <nav
        aria-label="Admin navigation"
        className="fixed bottom-0 left-0 right-0 z-40 shrink-0 border-t border-[#E6ECF5] bg-white/95 backdrop-blur-md pb-safe md:static"
      >
        <div className="grid h-16 grid-cols-4 items-center">
          {[
            { id: 'dashboard' as AdminView, label: 'Dashboard', icon: LayoutGrid },
            { id: 'bookings' as AdminView, label: 'Bookings', icon: CalendarCheck },
            { id: 'vehicles' as AdminView, label: 'Fleet', icon: Car },
            { id: 'menu' as AdminView, label: 'More', icon: MoreHorizontal },
          ].map((item) => {
            const Icon = item.icon;
            const active =
              view === item.id ||
              (item.id === 'menu' &&
                !['dashboard', 'bookings', 'vehicles'].includes(view));
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setView(item.id)}
                className={cn(
                  'relative flex h-full flex-col items-center justify-center gap-1 transition-colors',
                  active ? 'text-[#1D5BFF]' : 'text-[#64748B]'
                )}
              >
                {active && (
                  <motion.span
                    layoutId="admin-mobile-tab-bar"
                    transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                    className="absolute top-0 h-0.5 w-10 rounded-full bg-[#1D5BFF]"
                  />
                )}
                <Icon className="h-5 w-5" />
                <span className="text-[10px] font-semibold">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <FleetCrudModal
        open={crudOpen}
        onClose={() => setCrudOpen(false)}
        initialVehicle={editingVehicle}
        onSave={(vehicle) => {
          saveVehicle(vehicle);
          showToast({
            title: editingVehicle ? `Updated ${vehicle.name}` : `Added ${vehicle.name}`,
            variant: 'success',
          });
        }}
      />

      <NotificationDrawer
        open={notifOpen}
        onClose={() => setNotifOpen(false)}
        role="admin"
      />
    </div>
  );
}
