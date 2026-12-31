'use client';
import {mobileWP} from '@/lib/native-bridge';

import React, { useState } from 'react';
import {
  BarChart3,
  CalendarCheck,
  Car,
  ChevronDown,
  ChevronRight,
  DollarSign,
  FileSignature,
  FileText,
  Home,
  MapPin,
  MoreHorizontal,
  Settings,
  ShieldCheck,
  TrendingUp,
  Users,
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { NotificationDrawer } from '@/components/shell/NotificationDrawer';
import { BottomNav, MobileAppBar, SubHeader, fmtDate, money } from './ui';
import type { Booking, Vehicle } from '@/lib/types';

type Tab = 'dashboard' | 'bookings' | 'fleet' | 'more';
type MenuScreen =
  | 'menu'
  | 'bookings'
  | 'vehicles'
  | 'customers'
  | 'staff'
  | 'gps'
  | 'contracts'
  | 'reports'
  | 'settings';

const TABS: Array<{ id: Tab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'dashboard', label: 'Dashboard', icon: Home },
  { id: 'bookings', label: 'Bookings', icon: CalendarCheck },
  { id: 'fleet', label: 'Fleet', icon: Car },
  { id: 'more', label: 'More', icon: MoreHorizontal },
];

const MENU: Array<{
  id: Exclude<MenuScreen, 'menu'>;
  title: string;
  desc: string;
  icon: React.ComponentType<{ size?: number }>;
}> = [
  { id: 'bookings', title: 'Bookings', desc: 'Manage reservations', icon: CalendarCheck },
  { id: 'vehicles', title: 'Vehicles', desc: 'Add, edit and manage fleet', icon: Car },
  { id: 'customers', title: 'Customers', desc: 'Customer accounts and history', icon: Users },
  { id: 'staff', title: 'Staff', desc: 'Team, roles and permissions', icon: ShieldCheck },
  { id: 'gps', title: 'GPS Tracking', desc: 'Live location and route history', icon: MapPin },
  { id: 'contracts', title: 'Contracts', desc: 'Rental agreements and signatures', icon: FileSignature },
  { id: 'reports', title: 'Reports', desc: 'Revenue, bookings and performance', icon: BarChart3 },
  { id: 'settings', title: 'Settings', desc: 'App and business configuration', icon: Settings },
];

export function AdminApp() {
  const bookings = useAppStore((s) => s.bookings);
  const vehicles = useAppStore((s) => s.vehicles);

  const [tab, setTab] = useState<Tab>('dashboard');
  const [menuScreen, setMenuScreen] = useState<MenuScreen>('menu');
  const [notifOpen, setNotifOpen] = useState(false);

  const overview=useAppStore(s=>s.overview)
  const revenue = mobileWP ? (overview?.revenue??0) : bookings.reduce((sum, b) => sum + b.totalAmount, 0) || 24860;
  const totalBookings = mobileWP ? (overview?.totalBookings??0) : bookings.length || 132;
  const activeRentals = mobileWP ? (overview?.activeRentals??0) : bookings.filter((b) => b.status === 'Active').length || 38;
  const availableVehicles = mobileWP ? (overview?.availableVehicles??0) : vehicles.filter((v) => v.status === 'Available').length || 24;

  const goTab = (next: Tab) => {
    setTab(next);
    if (next === 'more') setMenuScreen('menu');
  };

  if (tab === 'more' && menuScreen !== 'menu') {
    return (
      <div className="ma-screen ma-screen--gray">
        <SubHeader
          title={MENU.find((m) => m.id === menuScreen)?.title ?? 'Admin'}
          subtitle={MENU.find((m) => m.id === menuScreen)?.desc}
          onBack={() => setMenuScreen('menu')}
        />
        <main className="ma-scroll ma-scroll--plain">
          {menuScreen === 'bookings' && <AdminBookings bookings={bookings} vehicles={vehicles} />}
          {menuScreen === 'vehicles' && <AdminVehicles vehicles={vehicles} />}
          {menuScreen === 'customers' && <AdminCustomers />}
          {menuScreen === 'staff' && <AdminStaff />}
          {menuScreen === 'gps' && <AdminGps vehicles={vehicles} />}
          {menuScreen === 'contracts' && <AdminContracts bookings={bookings} vehicles={vehicles} />}
          {menuScreen === 'reports' && <AdminReports revenue={revenue} bookings={totalBookings} active={activeRentals} available={availableVehicles} />}
          {menuScreen === 'settings' && <AdminSettings />}
        </main>
      </div>
    );
  }

  return (
    <div className="ma-screen ma-screen--gray">
      <MobileAppBar role="admin" onBell={() => setNotifOpen(true)} gray />
      <main className="ma-scroll">
        {tab === 'dashboard' && (
          <>
            <div className="ma-dashhead">
              <h1>Welcome, Admin</h1>
              <p>Business Overview</p>
            </div>

            <div className="ma-pad" style={{ marginTop: 12, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span className="ma-tiny" style={{ fontWeight: 700, color: '#475569' }}>{mobileWP?'All bookings':'This Month'}</span>
              {!mobileWP && <button type="button" className="ma-selectpill" aria-label="Select period">
                This Month <ChevronDown size={13} />
              </button>}
            </div>

            <div className="ma-statgrid">
              <div className="ma-stat ma-stat--revenue">
                <span className="ma-stat__icon" style={{ background: '#ecfdf5', color: '#10b981' }}>
                  <DollarSign size={20} />
                </span>
                <div className="ma-stat__body">
                  <span className="ma-stat__label">Total Revenue</span>
                  <div className="ma-stat__value">{money(revenue, true)}</div>
                </div>
                {!mobileWP && <span className="ma-stat__delta">+12%</span>}
              </div>
              <div className="ma-stat">
                <span className="ma-stat__icon" style={{ background: '#eef4ff', color: '#1d5bff' }}>
                  <CalendarCheck size={16} />
                </span>
                <span className="ma-stat__value">{totalBookings}</span>
                <span className="ma-stat__label">Total Bookings</span>
                {!mobileWP && <span className="ma-stat__delta">+8%</span>}
              </div>
              <div className="ma-stat">
                <span className="ma-stat__icon" style={{ background: '#f3f0ff', color: '#7c3aed' }}>
                  <TrendingUp size={16} />
                </span>
                <span className="ma-stat__value">{activeRentals}</span>
                <span className="ma-stat__label">Active Rentals</span>
              </div>
              <div className="ma-stat">
                <span className="ma-stat__icon" style={{ background: '#ecfdf5', color: '#10b981' }}>
                  <Car size={16} />
                </span>
                <span className="ma-stat__value">{availableVehicles}</span>
                <span className="ma-stat__label">Available Vehicles</span>
              </div>
            </div>

            {!mobileWP && <BookingTrendChart />}
          </>
        )}

        {tab === 'bookings' && <AdminBookings bookings={bookings} vehicles={vehicles} />}

        {tab === 'fleet' && <AdminVehicles vehicles={vehicles} />}

        {tab === 'more' && (
          <>
            <div className="ma-dashhead">
              <h1>Admin Menu</h1>
              <p>Manage every part of YP Auto Rental</p>
            </div>
            <div className="ma-listcard" style={{ marginTop: 14 }}>
              {MENU.map((item) => {
                const Icon = item.icon;
                return (
                  <button key={item.id} type="button" className="ma-menurow" onClick={() => setMenuScreen(item.id)}>
                    <span className="ma-menurow__icon"><Icon size={18} /></span>
                    <span className="ma-menurow__body">
                      <span className="ma-menurow__title">{item.title}</span>
                      <span className="ma-menurow__desc">{item.desc}</span>
                    </span>
                    <ChevronRight size={18} className="ma-menurow__chev" />
                  </button>
                );
              })}
            </div>
          </>
        )}
      </main>
      <BottomNav items={TABS} active={tab} onChange={goTab} />
      <NotificationDrawer open={notifOpen} onClose={() => setNotifOpen(false)} role="admin" />
    </div>
  );
}

function BookingTrendChart() {
  // Dec 1 → Dec 22, 2026 trend points (matches the client reference chart)
  const points = [
    [0, 96],
    [28, 88],
    [56, 78],
    [84, 70],
    [112, 62],
    [140, 50],
    [168, 44],
    [196, 32],
    [224, 22],
    [252, 14],
    [280, 10],
  ];
  const line = points.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x},${y}`).join(' ');
  const area = `${line} L280,108 L0,108 Z`;
  return (
    <div className="ma-chartcard">
      <h3>Booking Trend</h3>
      <svg viewBox="0 0 300 132" role="img" aria-label="Booking trend from Dec 1 to Dec 22">
        <defs>
          <linearGradient id="ma-trend-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1d5bff" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#1d5bff" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        {[0, 1, 2, 3, 4].map((i) => {
          const y = 108 - i * 22;
          return (
            <g key={i}>
              <line x1="28" y1={y} x2="294" y2={y} stroke="#eef2f7" strokeWidth="1" />
              <text x="22" y={y + 3} textAnchor="end" fontSize="7.5" fill="#94a3b8">{i * 20}</text>
            </g>
          );
        })}
        <path d={area} fill="url(#ma-trend-fill)" />
        <path d={line} fill="none" stroke="#1d5bff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        {points.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="2" fill="#fff" stroke="#1d5bff" strokeWidth="1.4" />
        ))}
        {[
          ['Dec 1', 0],
          ['Dec 8', 90],
          ['Dec 15', 182],
          ['Dec 22', 272],
        ].map(([label, x]) => (
          <text key={label} x={x as number} y="126" fontSize="7.5" fill="#94a3b8">{label}</text>
        ))}
      </svg>
    </div>
  );
}

function AdminBookings({ bookings, vehicles }: { bookings: Booking[]; vehicles: Vehicle[] }) {
  const rows = bookings.length
    ? bookings
    : vehicles.slice(0, 4).map((v, i) => ({
        id: `#YP-${4278 - i}`,
        vehicleId: v.id,
        vehicleName: v.name,
        pickupDate: '2027-01-10',
        returnDate: '2027-01-17',
        pickupLocation: 'Miami, FL',
        totalAmount: v.weeklyPrice * 1.15,
        status: (i === 0 ? 'Confirmed' : i === 1 ? 'Active' : i === 2 ? 'Pending' : 'Completed') as Booking['status'],
      }));
  return (
    <div className="ma-list" style={{ marginTop: 8 }}>
      {rows.map((b) => {
        const vehicle = vehicles.find((v) => v.id === b.vehicleId);
        return (
          <div key={b.id} className="ma-bookcard" style={{ margin: 0 }}>
            <div className="ma-carrow" style={{ borderBottom: 'none', paddingBottom: 0 }}>
              {vehicle && <img src={vehicle.imageUrl} alt={b.vehicleName} />}
              <div style={{ flex: 1 }}>
                <strong>{b.vehicleName}</strong>
                <span>{b.id} · {fmtDate(b.pickupDate)} – {fmtDate(b.returnDate)}</span>
              </div>
              <span className={`ma-statuspill ${b.status === 'Pending' ? 'ma-statuspill--amber' : b.status === 'Completed' ? 'ma-statuspill--muted' : ''}`}>
                {b.status}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 10, fontSize: 12, color: '#64748b' }}>
              <span>{b.pickupLocation}</span>
              <strong style={{ color: '#0b1f4b' }}>{money(b.totalAmount)}</strong>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function AdminVehicles({ vehicles }: { vehicles: Vehicle[] }) {
  return (
    <div className="ma-list" style={{ marginTop: 8 }}>
      {vehicles.map((v) => (
        <div key={v.id} className="ma-vrow">
          <div className="ma-vrow__media">
            <img src={v.imageUrl} alt={v.name} />
          </div>
          <div className="ma-vrow__body">
            <p className="ma-vrow__name">{v.name}</p>
            <p className="ma-vrow__sub">{v.year} · {v.category} · {v.plate}</p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
              <span className={`ma-statuspill ${v.status === 'Available' ? '' : v.status === 'Rented' ? 'ma-statuspill--amber' : 'ma-statuspill--muted'}`}>
                {v.status}
              </span>
              <span style={{ fontSize: 11, color: '#64748b' }}>{money(v.weeklyPrice)}/wk</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function AdminCustomers() {
  const customers = useAppStore((s) => s.customers);
  const rows = mobileWP || customers.length
    ? customers.map((c) => ({ name: c.name, email: c.email, sub: `${c.totalRentals ?? 0} rentals · ${money(c.lifetimeSpend ?? 0, true)} spent` }))
    : [
        { name: 'Elena Morales', email: 'elena.morales@email.com', sub: '4 bookings · VIP' },
        { name: 'Devon Brooks', email: 'devon.brooks@email.com', sub: '2 bookings' },
        { name: 'Priya Nair', email: 'priya.nair@email.com', sub: '6 bookings' },
        { name: 'Marcus Diaz', email: 'marcus.diaz@email.com', sub: '1 booking' },
      ];
  return (
    <div className="ma-list" style={{ marginTop: 8 }}>
      {rows.map((c) => (
        <div key={c.email} className="ma-bookcard" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 12 }}>
          <span className="ma-menurow__icon"><Users size={18} /></span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <strong style={{ display: 'block', fontSize: 13.5, color: '#0f172a' }}>{c.name}</strong>
            <span style={{ display: 'block', fontSize: 11, color: '#64748b' }}>{c.email} · {c.sub}</span>
          </div>
          <ChevronRight size={17} color="#94a3b8" />
        </div>
      ))}
    </div>
  );
}

function AdminStaff() {
  const staff = useAppStore((s) => s.staffMembers);
  const rows = mobileWP || staff.length
    ? staff.map((s) => ({ name: s.name, role: s.roleTitle, shift: `${s.department} · ${s.status} · ${s.activeTasks} tasks` }))
    : [
        { name: 'Marcus Diaz', role: 'Operations Lead', shift: 'Morning · 7:00 AM – 3:00 PM' },
        { name: 'Hannah Kim', role: 'Inspection Specialist', shift: 'Afternoon · 3:00 PM – 11:00 PM' },
        { name: 'Carlos Vega', role: 'Airport Agent', shift: 'Morning · 6:00 AM – 2:00 PM' },
      ];
  return (
    <div className="ma-list" style={{ marginTop: 8 }}>
      {rows.map((s) => (
        <div key={s.name} className="ma-bookcard" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 12 }}>
          <span className="ma-menurow__icon"><ShieldCheck size={18} /></span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <strong style={{ display: 'block', fontSize: 13.5, color: '#0f172a' }}>{s.name}</strong>
            <span style={{ display: 'block', fontSize: 11, color: '#64748b' }}>{s.role} · {s.shift}</span>
          </div>
          <span className="ma-statuspill">Active</span>
        </div>
      ))}
    </div>
  );
}

function AdminGps({ vehicles }: { vehicles: Vehicle[] }) {
  return (
    <div className="ma-list" style={{ marginTop: 8 }}>
      {vehicles.slice(0, 5).map((v) => (
        <div key={v.id} className="ma-bookcard" style={{ margin: 0 }}>
          <div className="ma-carrow" style={{ borderBottom: '1px solid #e6ecf5' }}>
            <img src={v.imageUrl} alt={v.name} />
            <div style={{ flex: 1 }}>
              <strong>{v.name}</strong>
              <span>{v.gps.address}</span>
            </div>
            <span className="ma-statuspill">{v.gps.speedMph} mph</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 10, fontSize: 11.5, color: '#64748b' }}>
            <span><MapPin size={12} style={{ display: 'inline', verticalAlign: '-2px' }} /> {v.gps.heading}</span>
            <span>{v.gps.lastPing}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

function AdminContracts({ bookings, vehicles }: { bookings: Booking[]; vehicles: Vehicle[] }) {
  const rows = bookings.length
    ? bookings
    : vehicles.slice(0, 3).map((v, i) => ({
        id: `#YP-${4278 - i}`,
        vehicleId: v.id,
        vehicleName: v.name,
        pickupDate: '2027-01-10',
        contractSigned: i !== 1,
      }));
  return (
    <div className="ma-list" style={{ marginTop: 8 }}>
      {rows.map((b) => {
        const vehicle = vehicles.find((v) => v.id === b.vehicleId);
        const signed = 'contractSigned' in b ? b.contractSigned : true;
        return (
          <div key={b.id} className="ma-bookcard" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 12 }}>
            {vehicle && <img src={vehicle.imageUrl} alt={b.vehicleName} style={{ width: 62, height: 46, borderRadius: 10, objectFit: 'cover' }} />}
            <div style={{ flex: 1 }}>
              <strong style={{ display: 'block', fontSize: 13, color: '#0f172a' }}>{b.vehicleName}</strong>
              <span style={{ display: 'block', fontSize: 11, color: '#64748b' }}>{b.id} · {fmtDate(b.pickupDate)}</span>
            </div>
            <span className={`ma-statuspill ${signed ? '' : 'ma-statuspill--amber'}`}>{signed ? 'Signed' : 'Pending'}</span>
          </div>
        );
      })}
    </div>
  );
}

function AdminReports({
  revenue,
  bookings,
  active,
  available,
}: {
  revenue: number;
  bookings: number;
  active: number;
  available: number;
}) {
  return (
    <>
      <div className="ma-statgrid" style={{ paddingTop: 8 }}>
        <div className="ma-stat ma-stat--revenue">
          <span className="ma-stat__icon" style={{ background: '#ecfdf5', color: '#10b981' }}><DollarSign size={20} /></span>
          <div className="ma-stat__body">
            <span className="ma-stat__label">Revenue</span>
            <div className="ma-stat__value">{money(revenue, true)}</div>
          </div>
          {!mobileWP && <span className="ma-stat__delta">+12%</span>}
        </div>
        <div className="ma-stat"><span className="ma-stat__value">{bookings}</span><span className="ma-stat__label">Bookings</span></div>
        <div className="ma-stat"><span className="ma-stat__value">{active}</span><span className="ma-stat__label">Active Rentals</span></div>
        <div className="ma-stat"><span className="ma-stat__value">{available}</span><span className="ma-stat__label">Available Vehicles</span></div>
      </div>
      <div className="ma-chartcard" style={{ marginTop: 14 }}>
        <h3>Reports</h3>
        <p className="ma-sub">Revenue, bookings and fleet performance are updated live from the shared workspace.</p>
      </div>
    </>
  );
}

function AdminSettings() {
  const settings = useAppStore((s) => s.settings);
  return (
    <div className="ma-listcard" style={{ marginTop: 10 }}>
      <div className="ma-menurow">
        <span className="ma-menurow__icon"><FileText size={18} /></span>
        <span className="ma-menurow__body">
          <span className="ma-menurow__title">Business Name</span>
          <span className="ma-menurow__desc">{settings.businessName}</span>
        </span>
      </div>
      <div className="ma-menurow">
        <span className="ma-menurow__icon"><Users size={18} /></span>
        <span className="ma-menurow__body">
          <span className="ma-menurow__title">Support Email</span>
          <span className="ma-menurow__desc">{settings.supportEmail}</span>
        </span>
      </div>
      <div className="ma-menurow">
        <span className="ma-menurow__icon"><DollarSign size={18} /></span>
        <span className="ma-menurow__body">
          <span className="ma-menurow__title">Tax Rate</span>
          <span className="ma-menurow__desc">{settings.taxRatePercent}% applied to rentals</span>
        </span>
      </div>
      <div className="ma-menurow">
        <span className="ma-menurow__icon"><MapPin size={18} /></span>
        <span className="ma-menurow__body">
          <span className="ma-menurow__title">Primary Branch</span>
          <span className="ma-menurow__desc">{settings.primaryBranch}</span>
        </span>
      </div>
    </div>
  );
}
