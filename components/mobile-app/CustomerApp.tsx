'use client';
import {mobileWP,wp} from '@/lib/native-bridge';

import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpDown,
  Calendar,
  CalendarCheck,
  CalendarPlus,
  Check,
  ChevronRight,
  Copy,
  CreditCard,
  Fuel,
  Gauge,
  Heart,
  Home,
  Lock,
  MapPin,
  MessageSquare,
  Plane,
  Search,
  Settings2,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  Star,
  Users,
  Wallet,
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { useRentalQuote } from '@/components/customer/useRentalQuote';
import { SEED_ADD_ONS } from '@/lib/mock-data';
import { calculateDaysBetween, filterAndSortVehicles } from '@/lib/rental-logic';
import { downloadBookingIcs } from '@/lib/ics';
import { NotificationDrawer } from '@/components/shell/NotificationDrawer';
import { CustomerChatTab, CustomerProfileTab } from '@/components/customer/CustomerTabsViews';
import {
  BottomNav,
  MobileAppBar,
  Sheet,
  Stepper,
  SubHeader,
  fmtDate,
  fmtDateWeekday,
  money,
} from './ui';
import type { Booking, PaymentMethodId, Vehicle, VehicleCategory } from '@/lib/types';

type Tab = 'home' | 'bookings' | 'chat' | 'profile';
type Screen = 'home' | 'list' | 'detail' | 'booking' | 'confirmation';

const TABS: Array<{ id: Tab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'bookings', label: 'Bookings', icon: CalendarCheck },
  { id: 'chat', label: 'Chat', icon: MessageSquare },
  { id: 'profile', label: 'Profile', icon: Users },
];

const PAYMENT_METHODS: Array<{
  id: PaymentMethodId;
  label: string;
  icon: React.ComponentType<{ size?: number }>;
}> = [
  { id: 'card', label: 'Credit / Debit Card', icon: CreditCard },
  { id: 'paypal', label: 'PayPal', icon: Wallet },
  { id: 'apple_pay', label: 'Apple Pay', icon: Smartphone },
  { id: 'google_pay', label: 'Google Pay', icon: Wallet },
];

function compactDate(iso: string) {
  const d = new Date(`${iso}T12:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function CustomerApp() {
  const profile = useAppStore((s) => s.profile);
  const vehicles = useAppStore((s) => s.vehicles);
  const search = useAppStore((s) => s.searchCriteria);
  const updateSearch = useAppStore((s) => s.updateSearchCriteria);
  const favorites = useAppStore((s) => s.favorites);
  const toggleFavorite = useAppStore((s) => s.toggleFavorite);
  const bookings = useAppStore((s) => s.bookings);

  const [tab, setTab] = useState<Tab>('home');
  const [screen, setScreen] = useState<Screen>('home');
  const [selectedId, setSelectedId] = useState<string>(vehicles[0]?.id ?? '');
  const [confirmed, setConfirmed] = useState<Booking | null>(null);
  const [notifOpen, setNotifOpen] = useState(false);

  const selected = vehicles.find((v) => v.id === selectedId) ?? vehicles[0];
  const firstName = profile.fullName.trim().split(' ')[0] || 'Tahajjud';
  const popular = vehicles.slice(0, 3);

  const openVehicle = (v: Vehicle) => {
    setSelectedId(v.id);
    setTab('home');
    setScreen('detail');
  };

  const goTab = (next: Tab) => {
    setTab(next);
    if (next === 'home') setScreen('home');
  };

  /* ---------------- HOME ---------------- */
  if (tab === 'home' && screen === 'home') {
    return (
      <div className="ma-screen ma-screen--gray">
        <MobileAppBar role="customer" onBell={() => setNotifOpen(true)} gray />
        <main className="ma-scroll">
          <div className="ma-greeting">
            <h1>Hello, {firstName} 👋</h1>
            <p>Find your perfect ride</p>
          </div>

          <div className="ma-segmented" role="tablist" aria-label="Rental mode">
            <button
              type="button"
              role="tab"
              aria-selected={search.mode === 'rent'}
              className={search.mode === 'rent' ? 'is-active' : ''}
              onClick={() => updateSearch({ mode: 'rent', pickupLocation: 'Miami, FL', returnLocation: 'Miami, FL' })}
            >
              Rent a Car
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={search.mode === 'airport'}
              className={search.mode === 'airport' ? 'is-active' : ''}
              onClick={() =>
                updateSearch({
                  mode: 'airport',
                  pickupLocation: 'Miami Intl Airport (MIA)',
                  returnLocation: 'Miami Intl Airport (MIA)',
                })
              }
            >
              Airport Pickup
            </button>
          </div>

          <div className="ma-searchcard">
            <div className="ma-locrow">
              <span className="ma-locrow__icon"><MapPin size={17} /></span>
              <div className="ma-locrow__body">
                <span className="ma-locrow__label">Pickup Location</span>
                <input
                  value={search.pickupLocation}
                  onChange={(e) => updateSearch({ pickupLocation: e.target.value })}
                  aria-label="Pickup Location"
                />
              </div>
              <ChevronRight size={16} color="#94a3b8" />
            </div>
            <div className="ma-locrow">
              <span className="ma-locrow__icon"><MapPin size={17} /></span>
              <div className="ma-locrow__body">
                <span className="ma-locrow__label">Return Location</span>
                <input
                  value={search.returnLocation}
                  onChange={(e) => updateSearch({ returnLocation: e.target.value })}
                  aria-label="Return Location"
                />
              </div>
              <ChevronRight size={16} color="#94a3b8" />
            </div>
            <div className="ma-dategrid">
              <label className="ma-datebox" style={{ position: 'relative' }}>
                <Calendar />
                <div style={{ minWidth: 0, flex: 1 }}>
                  <span>Pickup Date</span>
                  <div style={{ fontSize: 11.5, fontWeight: 700 }}>{fmtDate(search.pickupDate)}</div>
                </div>
                <input
                  type="date"
                  value={search.pickupDate}
                  onChange={(e) => updateSearch({ pickupDate: e.target.value })}
                  aria-label="Pickup Date"
                  style={{ position: 'absolute', inset: 0, opacity: 0, width: '100%', height: '100%', cursor: 'pointer' }}
                />
              </label>
              <label className="ma-datebox" style={{ position: 'relative' }}>
                <Calendar />
                <div style={{ minWidth: 0, flex: 1 }}>
                  <span>Return Date</span>
                  <div style={{ fontSize: 11.5, fontWeight: 700 }}>{fmtDate(search.returnDate)}</div>
                </div>
                <input
                  type="date"
                  value={search.returnDate}
                  onChange={(e) => updateSearch({ returnDate: e.target.value })}
                  aria-label="Return Date"
                  style={{ position: 'absolute', inset: 0, opacity: 0, width: '100%', height: '100%', cursor: 'pointer' }}
                />
              </label>
            </div>
            <button type="button" className="ma-btn" onClick={() => setScreen('list')}>
              <Search size={16} /> Search Vehicles
            </button>
          </div>

          <div className="ma-pad" style={{ marginTop: 20 }}>
            <div className="ma-section-title">
              <h2>Popular Vehicles</h2>
              <button type="button" className="ma-link" onClick={() => setScreen('list')}>See All</button>
            </div>
          </div>
          <div className="ma-list" style={{ paddingBottom: 8 }}>
            {popular.map((v) => {
              const fav = favorites.includes(v.id);
              return (
                <div key={v.id} className="ma-vehiclecard">
                  <div className="ma-vehiclecard__media">
                    <button
                      type="button"
                      onClick={() => openVehicle(v)}
                      aria-label={`View ${v.name} details`}
                      style={{ width: '100%', height: '100%', border: 'none', padding: 0, background: 'transparent', cursor: 'pointer' }}
                    >
                      <img src={v.imageUrl} alt={v.name} />
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleFavorite(v.id)}
                      aria-label={fav ? `Remove ${v.name} from favorites` : `Save ${v.name} to favorites`}
                      className={`ma-favbtn ${fav ? 'is-on' : ''}`}
                    >
                      <Heart size={16} />
                    </button>
                  </div>
                  <button
                    type="button"
                    className="ma-vehiclecard__body"
                    onClick={() => openVehicle(v)}
                    style={{ border: 'none', background: 'transparent', textAlign: 'left', cursor: 'pointer', width: '100%' }}
                  >
                    <p className="ma-vehiclecard__name">{v.name}</p>
                    <div className="ma-vehiclecard__meta">
                      <Star size={12} className="ma-star" />
                      <b style={{ color: '#0f172a' }}>{v.rating.toFixed(1)}</b>
                      <span>({v.reviews})</span>
                      <span>·</span>
                      <span>{v.category}</span>
                    </div>
                    <p className="ma-vehiclecard__price">
                      {money(v.weeklyPrice)} <span>/ week</span>
                    </p>
                  </button>
                </div>
              );
            })}
          </div>
        </main>
        <BottomNav items={TABS} active={tab} onChange={goTab} />
        <NotificationDrawer open={notifOpen} onClose={() => setNotifOpen(false)} role="customer" />
      </div>
    );
  }

  /* ---------------- VEHICLE LIST ---------------- */
  if (tab === 'home' && screen === 'list') {
    return <VehicleListScreen onBack={() => setScreen('home')} onSelect={openVehicle} />;
  }

  /* ---------------- VEHICLE DETAIL ---------------- */
  if (tab === 'home' && screen === 'detail' && selected) {
    return (
      <VehicleDetailScreen
        vehicle={selected}
        onBack={() => setScreen('list')}
        onBookNow={() => setScreen('booking')}
      />
    );
  }

  /* ---------------- BOOKING FLOW ---------------- */
  if (tab === 'home' && screen === 'booking' && selected) {
    return (
      <BookingScreen
        vehicle={selected}
        onBack={() => setScreen('detail')}
        onConfirmed={(booking) => {
          setConfirmed(booking);
          setScreen('confirmation');
        }}
      />
    );
  }

  /* ---------------- CONFIRMATION ---------------- */
  if (tab === 'home' && screen === 'confirmation' && confirmed && selected) {
    return (
      <ConfirmationScreen
        booking={confirmed}
        vehicle={selected}
        onViewBooking={() => {
          setTab('bookings');
          setScreen('home');
        }}
      />
    );
  }

  /* ---------------- OTHER TABS ---------------- */
  return (
    <div className="ma-screen ma-screen--gray">
      <MobileAppBar role="customer" onBell={() => setNotifOpen(true)} gray />
      <main className="ma-scroll">
        {tab === 'bookings' && (
          <CustomerBookings onBrowse={() => { setTab('home'); setScreen('list'); }} onOpen={(b) => setConfirmed(b)} />
        )}
        {tab === 'chat' && <div className="ma-embed"><CustomerChatTab /></div>}
        {tab === 'profile' && <div className="ma-embed"><CustomerProfileTab /></div>}
      </main>
      <BottomNav items={TABS} active={tab} onChange={goTab} />
      <NotificationDrawer open={notifOpen} onClose={() => setNotifOpen(false)} role="customer" />
    </div>
  );
}

/* ====================================================================== */
/* Vehicle list                                                           */
/* ====================================================================== */
function VehicleListScreen({
  onBack,
  onSelect,
}: {
  onBack: () => void;
  onSelect: (v: Vehicle) => void;
}) {
  const vehicles = useAppStore((s) => s.vehicles);
  const favorites = useAppStore((s) => s.favorites);
  const toggleFavorite = useAppStore((s) => s.toggleFavorite);
  const search = useAppStore((s) => s.searchCriteria);

  const [category, setCategory] = useState<'All' | VehicleCategory>('All');
  const [sortBy, setSortBy] = useState<'recommended' | 'price_asc' | 'price_desc' | 'rating_desc'>('recommended');
  const [maxPrice, setMaxPrice] = useState(800);
  const [filterOpen, setFilterOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);

  const days = calculateDaysBetween(search.pickupDate, search.returnDate);

  const filtered = useMemo(
    () =>
      filterAndSortVehicles(vehicles, {
        category,
        maxWeeklyPrice: maxPrice,
        minSeats: 2,
        transmission: 'All',
        sortBy,
      }),
    [vehicles, category, maxPrice, sortBy],
  );

  return (
    <div className="ma-screen ma-screen--gray" style={{ paddingBottom: 86 }}>
      <SubHeader
        title="Available Vehicles"
        subtitle={`${search.pickupLocation} · ${compactDate(search.pickupDate)} – ${compactDate(search.returnDate)} (${days} days)`}
        onBack={onBack}
      />
      <main className="ma-scroll ma-scroll--plain" style={{ paddingBottom: 78 }}>
        <div className="ma-chips" role="tablist" aria-label="Vehicle category">
          {(['All', 'SUV', 'Sedan', 'Truck'] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={category === cat}
              className={`ma-chip ${category === cat ? 'is-active' : ''}`}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="ma-list">
          {filtered.length === 0 && (
            <div className="ma-empty">
              <Search />
              <p className="ma-h3">No matching vehicles</p>
              <p className="ma-sub" style={{ marginTop: 4 }}>Try adjusting your category or price filter.</p>
            </div>
          )}
          {filtered.map((v) => {
            const fav = favorites.includes(v.id);
            return (
              <div key={v.id} className="ma-vrow">
                <button
                  type="button"
                  className="ma-vrow__media"
                  onClick={() => onSelect(v)}
                  aria-label={`View ${v.name}`}
                >
                  <img src={v.imageUrl} alt={v.name} />
                </button>
                <button
                  type="button"
                  className="ma-vrow__body"
                  onClick={() => onSelect(v)}
                  style={{ border: 'none', background: 'transparent', textAlign: 'left', cursor: 'pointer', padding: 0 }}
                >
                  <p className="ma-vrow__name">{v.name}</p>
                  <p className="ma-vrow__sub">{v.subtitle}</p>
                  <div className="ma-vrow__rating">
                    <Star size={11} className="ma-star" />
                    <b>{v.rating.toFixed(1)}</b>
                    <span>({v.reviews})</span>
                  </div>
                  <p className="ma-vrow__price">
                    {money(v.weeklyPrice)} <span>/ week</span>
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => toggleFavorite(v.id)}
                  aria-label={fav ? `Remove ${v.name} from favorites` : `Save ${v.name} to favorites`}
                  className={`ma-favbtn ${fav ? 'is-on' : ''}`}
                  style={{ top: 8, right: 8 }}
                >
                  <Heart size={15} />
                </button>
              </div>
            );
          })}
        </div>
      </main>

      <div className="ma-listactions">
        <button type="button" className="ma-btn" onClick={() => setFilterOpen(true)}>
          <SlidersHorizontal size={16} /> Filter
        </button>
        <button type="button" className="ma-btn" onClick={() => setSortOpen(true)}>
          <ArrowUpDown size={16} /> Sort
        </button>
      </div>

      <Sheet open={filterOpen} title="Filter vehicles" onClose={() => setFilterOpen(false)}>
        <div className="ma-field">
          <span className="ma-label">Category</span>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {(['All', 'SUV', 'Sedan', 'Truck'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                className={`ma-chip ${category === cat ? 'is-active' : ''}`}
                onClick={() => setCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
        <div className="ma-field" style={{ marginTop: 16 }}>
          <span className="ma-label">Max weekly price: {money(maxPrice, true)}</span>
          <input
            type="range"
            min={300}
            max={800}
            step={10}
            value={maxPrice}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
            className="ma-slider"
            aria-label="Maximum weekly price"
          />
        </div>
        <button type="button" className="ma-btn" style={{ marginTop: 18 }} onClick={() => setFilterOpen(false)}>
          Show {filtered.length} vehicles
        </button>
      </Sheet>

      <Sheet open={sortOpen} title="Sort vehicles" onClose={() => setSortOpen(false)}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {(
            [
              ['recommended', 'Recommended'],
              ['price_asc', 'Price: Low to High'],
              ['price_desc', 'Price: High to Low'],
              ['rating_desc', 'Top rated'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={`ma-paymethod ${sortBy === id ? 'is-active' : ''}`}
              onClick={() => { setSortBy(id); setSortOpen(false); }}
            >
              <span className="ma-paymethod__label">{label}</span>
              <span className={`ma-radio ${sortBy === id ? 'ma-radio--on' : ''}`} />
            </button>
          ))}
        </div>
      </Sheet>
    </div>
  );
}

/* ====================================================================== */
/* Vehicle detail                                                         */
/* ====================================================================== */
function VehicleDetailScreen({
  vehicle,
  onBack,
  onBookNow,
}: {
  vehicle: Vehicle;
  onBack: () => void;
  onBookNow: () => void;
}) {
  const { price, error } = useRentalQuote(vehicle);
  const favorites = useAppStore((s) => s.favorites);
  const toggleFavorite = useAppStore((s) => s.toggleFavorite);
  const [activeSlide, setActiveSlide] = useState(0);
  const [termsOpen, setTermsOpen] = useState(false);

  const slides = vehicle.gallery.length > 0 ? vehicle.gallery : [vehicle.imageUrl];
  const fav = favorites.includes(vehicle.id);
  const weekly = mobileWP ? vehicle.weeklyPrice : price.baseAmount || vehicle.weeklyPrice;

  return (
    <div className="ma-screen" style={{ paddingBottom: 88 }}>
      <main className="ma-scroll ma-scroll--plain" style={{ paddingBottom: 96 }}>
        <div className="ma-detail__hero">
          <img src={slides[activeSlide] ?? vehicle.imageUrl} alt={vehicle.name} />
          <button type="button" onClick={onBack} aria-label="Back to vehicle list" className="ma-iconbtn ma-detail__back">
            <ArrowLeft size={20} />
          </button>
          <button
            type="button"
            onClick={() => toggleFavorite(vehicle.id)}
            aria-label={fav ? 'Remove from favorites' : 'Save to favorites'}
            className={`ma-iconbtn ma-detail__fav ${fav ? 'is-on' : ''}`}
            style={{ color: fav ? '#ef4444' : undefined }}
          >
            <Heart size={19} fill={fav ? '#ef4444' : 'none'} />
          </button>
          <span className="ma-detail__count">{activeSlide + 1} / {slides.length}</span>
        </div>

        <div className="ma-thumbs">
          {slides.slice(0, 4).map((url, idx) => (
            <button
              key={`${url}-${idx}`}
              type="button"
              onClick={() => setActiveSlide(idx)}
              aria-label={`Show photo ${idx + 1}`}
              className={activeSlide === idx ? 'is-active' : ''}
            >
              <img src={url} alt={`${vehicle.name} view ${idx + 1}`} />
            </button>
          ))}
        </div>

        <div className="ma-detail__body">
          <h1 className="ma-h1" style={{ fontSize: 23 }}>{vehicle.name}</h1>
          <div className="ma-ratingline">
            <Star size={14} className="ma-star" />
            <b>{vehicle.rating.toFixed(1)}</b>
            <span>({vehicle.reviews} reviews)</span>
          </div>

          <div className="ma-specs">
            <div className="ma-spec"><Users size={17} />{vehicle.seats} Seats</div>
            <div className="ma-spec"><Settings2 size={17} />{vehicle.transmission}</div>
            <div className="ma-spec"><Fuel size={17} />{vehicle.fuel}</div>
            <div className="ma-spec"><Gauge size={17} />{vehicle.mpg} MPG</div>
          </div>

          <div className="ma-pricerow">
            <div>
              <p className="ma-pricerow__label">Rent Price</p>
              <p className="ma-pricerow__value">
                {money(weekly)} <span>/ week</span>
              </p>
            </div>
            <p className="ma-minimum">7-day minimum</p>
          </div>

          <button type="button" className="ma-termsrow" onClick={() => setTermsOpen(true)}>
            Rental Terms
            <ChevronRight size={17} color="#94a3b8" />
          </button>

          {error && (
            <p className="ma-error" style={{ marginTop: 10 }}>{error}</p>
          )}
        </div>
      </main>

      <div className="ma-stickycta">
        <button type="button" className="ma-btn" onClick={onBookNow}>Book Now</button>
      </div>

      <Sheet open={termsOpen} title="Rental Terms" onClose={() => setTermsOpen(false)}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 12.5, color: '#475569', lineHeight: 1.55 }}>
          <p style={{ margin: 0 }}>• Minimum rental age is 21 with a valid driver&apos;s license.</p>
          <p style={{ margin: 0 }}>• Weekly rates require a 7-day minimum rental period.</p>
          <p style={{ margin: 0 }}>• Unlimited Florida mileage on all YP Auto Rental vehicles.</p>
          <p style={{ margin: 0 }}>• Free cancellation up to 24 hours before pickup.</p>
          <p style={{ margin: 0 }}>• Vehicle must be returned with the same fuel level at pickup.</p>
        </div>
      </Sheet>
    </div>
  );
}

/* ====================================================================== */
/* Booking flow (details → add-ons → payment)                             */
/* ====================================================================== */
function BookingScreen({
  vehicle,
  onBack,
  onConfirmed,
}: {
  vehicle: Vehicle;
  onBack: () => void;
  onConfirmed: (booking: Booking) => void;
}) {
  const search = useAppStore((s) => s.searchCriteria);
  const createLocalBooking = useAppStore((s) => s.createLocalBooking);
  const showToast = useAppStore((s) => s.showToast);

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [addOnIds, setAddOnIds] = useState<string[]>([]);
  const [method, setMethod] = useState<PaymentMethodId>('card');
  const [agreed, setAgreed] = useState(false);
  const [payError, setPayError] = useState<string | null>(null);

  const { price, error } = useRentalQuote(vehicle, addOnIds);
  const days = Math.max(1, calculateDaysBetween(search.pickupDate, search.returnDate));

  const toggleAddOn = (id: string) =>
    setAddOnIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const [saving,setSaving]=useState(false)
  const pay = async () => {
    if (error) {
      setPayError(error);
      return;
    }
    if (!agreed) {
      setPayError('Please agree to the Rental Terms & Conditions to continue.');
      return;
    }
    setPayError(null);
    if(mobileWP){
      setSaving(true)
      try{
        const booking=await wp.create({...search,vehicleId:vehicle.id,addOnIds,paymentMethod:method,totalAmount:price.totalAmount})
        useAppStore.setState(s=>({bookings:[booking,...s.bookings]}))
        onConfirmed(booking)
      }catch(err){setPayError(String(err))}
      finally{setSaving(false)}
      return
    }
    const booking = createLocalBooking({
      vehicle,
      pickupLocation: search.pickupLocation,
      returnLocation: search.returnLocation,
      pickupDate: search.pickupDate,
      returnDate: search.returnDate,
      pickupTime: search.pickupTime,
      returnTime: search.returnTime,
      days,
      addOnIds,
      baseAmount: price.baseAmount,
      addOnsAmount: price.addOnsAmount,
      taxAmount: price.taxAmount,
      totalAmount: price.totalAmount,
      paymentMethod: method,
    });
    showToast({ title: 'Payment successful', description: `${booking.id} confirmed.`, variant: 'success' });
    onConfirmed(booking);
  };

  const title = step === 3 ? 'Payment' : 'Book Your Vehicle';

  return (
    <div className="ma-screen" style={{ paddingBottom: 92 }}>
      <SubHeader title={title} onBack={() => (step === 1 ? onBack() : setStep((step - 1) as 1 | 2))} />
      <Stepper steps={['Details', 'Add-ons', 'Payment']} current={step} />

      <main className="ma-scroll ma-scroll--plain" style={{ paddingBottom: 100 }}>
        {step === 1 && (
          <>
            <div className="ma-bookcard">
              <h3 className="ma-bookcard__title">Booking Details</h3>
              <div className="ma-carrow">
                <img src={vehicle.imageUrl} alt={vehicle.name} />
                <div>
                  <strong>{vehicle.name}</strong>
                  <span>{vehicle.subtitle} · {vehicle.category}</span>
                </div>
              </div>
              <div className="ma-leg">
                <span className="ma-leg__dot" />
                <div>
                  <div className="ma-leg__label">Pickup</div>
                  <div className="ma-leg__place">{search.pickupLocation}</div>
                  <div className="ma-leg__time">{fmtDateWeekday(search.pickupDate)} · {search.pickupTime}</div>
                </div>
              </div>
              <div className="ma-leg" style={{ paddingBottom: 2 }}>
                <span className="ma-leg__dot ma-leg__dot--end" />
                <div>
                  <div className="ma-leg__label">Return</div>
                  <div className="ma-leg__place">{search.returnLocation}</div>
                  <div className="ma-leg__time">{fmtDateWeekday(search.returnDate)} · {search.returnTime}</div>
                </div>
              </div>
            </div>

            <div className="ma-bookcard" style={{ marginTop: 12 }}>
              <h3 className="ma-bookcard__title">Rental Summary</h3>
              <div className="ma-summary-row">
                <span>Rental ({days} days)</span>
                <span>{money(price.baseAmount)}</span>
              </div>
              <div className="ma-summary-row">
                <span>Taxes &amp; Fees</span>
                <span>{money(price.taxAmount)}</span>
              </div>
              <div className="ma-summary-row ma-summary-row--total">
                <span>Total</span>
                <span>{money(price.totalAmount)}</span>
              </div>
            </div>
            {error && <p className="ma-error" style={{ margin: '10px 18px 0' }}>{error}</p>}
          </>
        )}

        {step === 2 && (
          <>
            <div className="ma-pad" style={{ marginBottom: 10 }}>
              <p className="ma-sub">{mobileWP && !vehicle.addOns?.length ? 'No extras available.' : 'Add extras to your rental. Prices are per week.'}</p>
            </div>
            <div className="ma-list" style={{ gap: 10 }}>
              {(mobileWP ? vehicle.addOns ?? [] : SEED_ADD_ONS).map((addon) => {
                const on = addOnIds.includes(addon.id);
                return (
                  <button
                    key={addon.id}
                    type="button"
                    className={`ma-addon ${on ? 'is-active' : ''}`}
                    onClick={() => toggleAddOn(addon.id)}
                    aria-pressed={on}
                  >
                    <span className={`ma-check ${on ? 'is-on' : ''}`}>{on && <Check size={13} strokeWidth={3} />}</span>
                    <span style={{ flex: 1 }}>
                      <strong style={{ display: 'block', fontSize: 13, color: '#0f172a' }}>{addon.name}</strong>
                      <span style={{ display: 'block', fontSize: 11, color: '#64748b', marginTop: 2 }}>{addon.description}</span>
                    </span>
                    <span style={{ fontSize: 12.5, fontWeight: 800, color: '#0b1f4b' }}>+{money(addon.pricePerWeek)}/wk</span>
                  </button>
                );
              })}
            </div>
            <div className="ma-bookcard" style={{ marginTop: 12 }}>
              <div className="ma-summary-row"><span>Rental ({days} days)</span><span>{money(price.baseAmount)}</span></div>
              {price.addOnsAmount > 0 && (
                <div className="ma-summary-row"><span>Add-ons</span><span>{money(price.addOnsAmount)}</span></div>
              )}
              <div className="ma-summary-row"><span>Taxes &amp; Fees</span><span>{money(price.taxAmount)}</span></div>
              <div className="ma-summary-row ma-summary-row--total"><span>Total</span><span>{money(price.totalAmount)}</span></div>
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <div className="ma-totalbox">
              <span>Total Amount</span>
              <strong>{money(price.totalAmount)}</strong>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 9, padding: '14px 18px 0' }}>
              {PAYMENT_METHODS.map((pm) => {
                const Icon = pm.icon;
                const on = method === pm.id;
                return (
                  <button
                    key={pm.id}
                    type="button"
                    className={`ma-paymethod ${on ? 'is-active' : ''}`}
                    onClick={() => setMethod(pm.id)}
                    role="radio"
                    aria-checked={on}
                  >
                    <span className="ma-paymethod__icon"><Icon size={17} /></span>
                    <span className="ma-paymethod__label">{pm.label}</span>
                    <span className={`ma-radio ${on ? 'ma-radio--on' : ''}`} aria-hidden="true" />
                  </button>
                );
              })}
            </div>
            <label className="ma-termscheck">
              <button
                type="button"
                className={`ma-check ${agreed ? 'is-on' : ''}`}
                onClick={() => setAgreed((v) => !v)}
                aria-label="Agree to Rental Terms and Conditions"
                aria-pressed={agreed}
              >
                {agreed && <Check size={13} strokeWidth={3} />}
              </button>
              <span onClick={() => setAgreed((v) => !v)}>I agree to the Rental Terms &amp; Conditions</span>
            </label>
            {payError && <p className="ma-error" style={{ margin: '10px 18px 0' }} role="alert">{payError}</p>}
          </>
        )}
      </main>

      <div className="ma-stickycta">
        {mobileWP && step === 2 && error && <p role="alert">{error}</p>}
        {step < 3 ? (
          <button
            type="button"
            className="ma-btn"
            disabled={mobileWP && !!error}
            onClick={() => setStep((step + 1) as 2 | 3)}
          >
            Continue
          </button>
        ) : (
          <>
            <button type="button" className="ma-btn" disabled={saving} onClick={pay}>{mobileWP?"Request booking":"Pay Now"}</button>
            <div className="ma-secure"><Lock size={12} /> {mobileWP?'No payment is collected here.':'Secure & Encrypted Payment'}</div>
          </>
        )}
      </div>
    </div>
  );
}

/* ====================================================================== */
/* Confirmation                                                           */
/* ====================================================================== */
function ConfirmationScreen({
  booking,
  vehicle,
  onViewBooking,
}: {
  booking: Booking;
  vehicle: Vehicle;
  onViewBooking: () => void;
}) {
  const showToast = useAppStore((s) => s.showToast);
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(booking.id);
    } catch {
      /* ignore */
    }
    setCopied(true);
    showToast({ title: `Copied ${booking.id}`, variant: 'info' });
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="ma-screen" style={{ background: '#fff' }}>
      <main className="ma-confirm">
        <div className="ma-confirm__icon">
          <span className="ma-confirm__spark" style={{ width: 8, height: 8, top: -14, left: 6 }} />
          <span className="ma-confirm__spark" style={{ width: 5, height: 5, top: 2, right: -22, background: '#60a5fa' }} />
          <span className="ma-confirm__spark" style={{ width: 6, height: 6, bottom: 4, left: -26, background: '#a78bfa' }} />
          <Check size={40} strokeWidth={3} />
        </div>
        <h1 className="ma-h1" style={{ marginTop: 18 }}>{mobileWP?booking.status:"Booking Confirmed!"}</h1>
        <p className="ma-sub" style={{ marginTop: 6 }}>{mobileWP?"Booking details":"Your vehicle has been successfully reserved."}</p>

        <div className="ma-confirm__card">
          <div className="ma-confirm__row" style={{ borderBottom: '1px solid #e6ecf5', paddingTop: 0 }}>
            <div style={{ flex: 1 }}>
              <span>Booking ID</span>
              <b style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontSize: 15 }}>{booking.id}</b>
            </div>
            <button type="button" onClick={copy} aria-label="Copy Booking ID" className="ma-iconbtn" style={{ width: 34, height: 34 }}>
              {copied ? <Check size={15} /> : <Copy size={15} />}
            </button>
          </div>
          <div className="ma-confirm__row">
            <img src={vehicle.imageUrl} alt={booking.vehicleName} />
            <div>
              <b>{booking.vehicleName}</b>
              <span>{vehicle.subtitle} · {vehicle.category}</span>
            </div>
          </div>
          <div className="ma-confirm__row">
            <Calendar size={16} />
            <div>
              <b>{fmtDate(booking.pickupDate)} – {fmtDate(booking.returnDate)}</b>
              <span>{booking.pickupTime} pickup · {booking.days} days</span>
            </div>
          </div>
          <div className="ma-confirm__row" style={{ paddingBottom: 0 }}>
            <MapPin size={16} />
            <div>
              <b>{booking.pickupLocation}</b>
              <span>Total paid {money(booking.totalAmount)}</span>
            </div>
          </div>
        </div>

        <div style={{ width: '100%', marginTop: 22, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <button type="button" className="ma-btn" onClick={onViewBooking}>View Booking</button>
          <button
            type="button"
            className="ma-btn ma-btn--outline"
            onClick={() => {
              downloadBookingIcs(booking);
              showToast({ title: 'Calendar file downloaded', description: `${booking.id}.ics ready to import.`, variant: 'success' });
            }}
          >
            <CalendarPlus size={16} /> Add to Calendar
          </button>
        </div>
      </main>
    </div>
  );
}

/* ====================================================================== */
/* Bookings tab                                                           */
/* ====================================================================== */
function CustomerBookings({
  onBrowse,
  onOpen,
}: {
  onBrowse: () => void;
  onOpen: (booking: Booking) => void;
}) {
  const bookings = useAppStore((s) => s.bookings);
  const vehicles = useAppStore((s) => s.vehicles);
  const showToast = useAppStore((s) => s.showToast);
  const [active, setActive] = useState<Booking | null>(null);

  if (active) {
    const vehicle = vehicles.find((v) => v.id === active.vehicleId) ?? vehicles[0];
    return (
      <div style={{ margin: '0 -18px' }}>
        <SubHeader title="Booking Details" onBack={() => setActive(null)} />
        <ConfirmationScreen booking={active} vehicle={vehicle} onViewBooking={() => setActive(null)} />
      </div>
    );
  }

  return (
    <div style={{ paddingTop: 8 }}>
      <div className="ma-pad" style={{ marginBottom: 12 }}>
        <h1 className="ma-h2">My Bookings</h1>
        <p className="ma-sub" style={{ marginTop: 3 }}>Manage your upcoming and past rentals</p>
      </div>
      {bookings.length === 0 ? (
        <div className="ma-empty">
          <CalendarCheck />
          <p className="ma-h3">No bookings yet</p>
          <p className="ma-sub" style={{ marginTop: 4 }}>Reserve your next vehicle to see it here.</p>
          <button type="button" className="ma-btn" style={{ marginTop: 14 }} onClick={onBrowse}>Browse Cars</button>
        </div>
      ) : (
        <div className="ma-list">
          {bookings.map((b) => {
            const vehicle = vehicles.find((v) => v.id === b.vehicleId);
            return (
              <div key={b.id} className="ma-bookcard" style={{ margin: 0 }}>
                <div className="ma-carrow" style={{ borderBottom: 'none', paddingBottom: 0 }}>
                  {vehicle && <img src={vehicle.imageUrl} alt={b.vehicleName} />}
                  <div style={{ flex: 1 }}>
                    <strong>{b.vehicleName}</strong>
                    <span>{b.id} · {fmtDate(b.pickupDate)} – {fmtDate(b.returnDate)}</span>
                  </div>
                  <span className="ma-statuspill">{b.status}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 12, paddingTop: 12, borderTop: '1px solid #e6ecf5' }}>
                  <strong style={{ fontSize: 15, color: '#0b1f4b' }}>{money(b.totalAmount)}</strong>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      type="button"
                      className="ma-btn ma-btn--outline ma-btn--sm"
                      style={{ width: 'auto' }}
                      onClick={() => {
                        downloadBookingIcs(b);
                        showToast({ title: `Exported ${b.id}.ics`, variant: 'success' });
                      }}
                    >
                      <CalendarPlus size={14} /> Calendar
                    </button>
                    <button type="button" className="ma-btn ma-btn--sm" style={{ width: 'auto' }} onClick={() => setActive(b)}>
                      View
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
