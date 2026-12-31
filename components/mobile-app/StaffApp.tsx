'use client';
import {mobileWP,wp} from '@/lib/native-bridge';

import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CalendarCheck,
  Car,
  Check,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  FileText,
  Fuel,
  Gauge,
  Home,
  MapPin,
  MoreHorizontal,
  ShieldCheck,
  Truck,
  Upload,
  Users,
  Wrench,
  XCircle,
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { NotificationDrawer } from '@/components/shell/NotificationDrawer';
import { BottomNav, MobileAppBar, Sheet, Stepper, SubHeader, fmtDate } from './ui';
import type { Booking, InspectionCondition, Vehicle } from '@/lib/types';

type Tab = 'home' | 'bookings' | 'vehicles' | 'more';
type Screen = 'home' | 'inspection' | 'documents' | 'fleet';

const TABS: Array<{ id: Tab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'bookings', label: 'Bookings', icon: CalendarCheck },
  { id: 'vehicles', label: 'Vehicles', icon: Car },
  { id: 'more', label: 'More', icon: MoreHorizontal },
];

function todayLabel() {
  return new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function StaffApp() {
  const bookings = useAppStore((s) => s.bookings);
  const vehicles = useAppStore((s) => s.vehicles);

  const [tab, setTab] = useState<Tab>('home');
  const [screen, setScreen] = useState<Screen>('home');
  const [notifOpen, setNotifOpen] = useState(false);
  const [docsOpen, setDocsOpen] = useState(false);

  const pickups = bookings.filter((b) => b.status === 'Confirmed' || b.status === 'Pending').length || (mobileWP?0:8);
  const returns = bookings.filter((b) => b.status === 'Active').length || (mobileWP?0:6);
  const pending = bookings.filter((b) => b.status === 'Pending').length || (mobileWP?0:3);
  const activeRentals = bookings.filter((b) => b.status === 'Active').length || (mobileWP?0:12);

  const goTab = (next: Tab) => {
    setTab(next);
    setScreen('home');
  };

  if (tab === 'home' && screen === 'inspection') {
    return <InspectionScreen onBack={() => setScreen('home')} />;
  }

  if (tab === 'home' && screen === 'documents') {
    return <VehicleDocumentsScreen onBack={() => setScreen('home')} />;
  }

  if (tab === 'home' && screen === 'fleet') {
    return <FleetListScreen onBack={() => setScreen('home')} />;
  }

  return (
    <div className="ma-screen ma-screen--gray">
      <MobileAppBar role="staff" onBell={() => setNotifOpen(true)} gray />
      <main className="ma-scroll">
        {tab === 'home' && (
          <>
            <div className="ma-dashhead">
              <h1>Hello, Staff</h1>
              <p>Operations Team</p>
              <div className="ma-dashhead__date">Today, {todayLabel()}</div>
            </div>

            <div className="ma-statgrid">
              <div className="ma-stat">
                <span className="ma-stat__icon" style={{ background: '#ecfdf5', color: '#10b981' }}>
                  <Truck size={16} />
                </span>
                <span className="ma-stat__value">{pickups}</span>
                <span className="ma-stat__label">Pickups</span>
              </div>
              <div className="ma-stat">
                <span className="ma-stat__icon" style={{ background: '#eef4ff', color: '#1d5bff' }}>
                  <Car size={16} />
                </span>
                <span className="ma-stat__value">{returns}</span>
                <span className="ma-stat__label">Returns</span>
              </div>
              <div className="ma-stat">
                <span className="ma-stat__icon" style={{ background: '#fffbeb', color: '#f59e0b' }}>
                  <ClipboardCheck size={16} />
                </span>
                <span className="ma-stat__value">{pending}</span>
                <span className="ma-stat__label">Pending</span>
              </div>
              <div className="ma-stat">
                <span className="ma-stat__icon" style={{ background: '#f3f0ff', color: '#7c3aed' }}>
                  <CalendarCheck size={16} />
                </span>
                <span className="ma-stat__value">{activeRentals}</span>
                <span className="ma-stat__label">Active Rentals</span>
              </div>
            </div>

            <div className="ma-listcard" style={{ marginTop: 14 }}>
              <button type="button" className="ma-menurow" onClick={() => goTab('bookings')}>
                <span className="ma-menurow__icon"><CalendarCheck size={18} /></span>
                <span className="ma-menurow__body">
                  <span className="ma-menurow__title">Bookings</span>
                  <span className="ma-menurow__desc">View and manage reservations</span>
                </span>
                <ChevronRight size={18} className="ma-menurow__chev" />
              </button>
              <button type="button" className="ma-menurow" onClick={() => setScreen('inspection')}>
                <span className="ma-menurow__icon"><ClipboardCheck size={18} /></span>
                <span className="ma-menurow__body">
                  <span className="ma-menurow__title">Vehicle Inspections</span>
                  <span className="ma-menurow__desc">Pickup &amp; return condition checks</span>
                </span>
                <ChevronRight size={18} className="ma-menurow__chev" />
              </button>
              <button type="button" className="ma-menurow" onClick={() => setScreen('documents')}>
                <span className="ma-menurow__icon"><FileText size={18} /></span>
                <span className="ma-menurow__body">
                  <span className="ma-menurow__title">Vehicle Documents</span>
                  <span className="ma-menurow__desc">Registration, insurance &amp; service</span>
                </span>
                <ChevronRight size={18} className="ma-menurow__chev" />
              </button>
              <button type="button" className="ma-menurow" onClick={() => setScreen('fleet')}>
                <span className="ma-menurow__icon"><Wrench size={18} /></span>
                <span className="ma-menurow__body">
                  <span className="ma-menurow__title">Fleet Management</span>
                  <span className="ma-menurow__desc">Status, mileage and availability</span>
                </span>
                <ChevronRight size={18} className="ma-menurow__chev" />
              </button>
            </div>
          </>
        )}

        {tab === 'bookings' && <BookingsList bookings={bookings} vehicles={vehicles} />}

        {tab === 'vehicles' && <VehiclesList vehicles={vehicles} />}

        {tab === 'more' && (
          <>
            <div className="ma-dashhead">
              <h1>More</h1>
              <p>Staff tools &amp; account</p>
            </div>
            <div className="ma-listcard" style={{ marginTop: 14 }}>
              <button type="button" className="ma-menurow" onClick={() => { setTab('home'); setScreen('inspection'); }}>
                <span className="ma-menurow__icon"><ClipboardCheck size={18} /></span>
                <span className="ma-menurow__body">
                  <span className="ma-menurow__title">Start Inspection</span>
                  <span className="ma-menurow__desc">Pickup or return condition check</span>
                </span>
                <ChevronRight size={18} className="ma-menurow__chev" />
              </button>
              <button type="button" className="ma-menurow" onClick={() => setDocsOpen(true)}>
                <span className="ma-menurow__icon"><FileText size={18} /></span>
                <span className="ma-menurow__body">
                  <span className="ma-menurow__title">Vehicle Documents</span>
                  <span className="ma-menurow__desc">Compliance overview</span>
                </span>
                <ChevronRight size={18} className="ma-menurow__chev" />
              </button>
              <button type="button" className="ma-menurow" onClick={() => { setTab('home'); setScreen('fleet'); }}>
                <span className="ma-menurow__icon"><Wrench size={18} /></span>
                <span className="ma-menurow__body">
                  <span className="ma-menurow__title">Fleet Management</span>
                  <span className="ma-menurow__desc">All YP vehicles</span>
                </span>
                <ChevronRight size={18} className="ma-menurow__chev" />
              </button>
            </div>
          </>
        )}
      </main>
      <BottomNav items={TABS} active={tab} onChange={goTab} />
      <NotificationDrawer open={notifOpen} onClose={() => setNotifOpen(false)} role="staff" />
      <Sheet open={docsOpen} title="Vehicle Documents" onClose={() => setDocsOpen(false)}>
        <p className="ma-sub">Open the Vehicle Documents screen from the Home menu to review registration, insurance and service dates.</p>
      </Sheet>
    </div>
  );
}

function BookingsList({ bookings, vehicles }: { bookings: Booking[]; vehicles: Vehicle[] }) {
  const rows = bookings.length
    ? bookings
    : vehicles.slice(0, 3).map((v, i) => ({
        id: `#YP-${4278 - i}`,
        vehicleId: v.id,
        vehicleName: v.name,
        pickupDate: '2027-01-10',
        returnDate: '2027-01-17',
        pickupLocation: 'Miami, FL',
        status: (i === 0 ? 'Confirmed' : i === 1 ? 'Active' : 'Pending') as Booking['status'],
      }));
  return (
    <>
      <div className="ma-dashhead">
        <h1>Bookings</h1>
        <p>{rows.length} reservations in the workspace</p>
      </div>
      <div className="ma-list" style={{ marginTop: 14 }}>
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
                <span className={`ma-statuspill ${b.status === 'Pending' ? 'ma-statuspill--amber' : b.status === 'Active' ? '' : 'ma-statuspill--muted'}`}>
                  {b.status}
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 10, fontSize: 11, color: '#64748b' }}>
                <MapPin size={13} /> {b.pickupLocation}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

function VehiclesList({ vehicles }: { vehicles: Vehicle[] }) {
  return (
    <>
      <div className="ma-dashhead">
        <h1>Vehicles</h1>
        <p>{vehicles.length} vehicles in the fleet</p>
      </div>
      <div className="ma-list" style={{ marginTop: 14 }}>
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
                <span style={{ fontSize: 11, color: '#64748b' }}><Gauge size={11} style={{ display: 'inline', verticalAlign: '-1px' }} /> {v.mileage.toLocaleString()} mi</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

function FleetListScreen({ onBack }: { onBack: () => void }) {
  const vehicles = useAppStore((s) => s.vehicles);
  return (
    <div className="ma-screen ma-screen--gray">
      <SubHeader title="Fleet Management" subtitle="Status, mileage and availability" onBack={onBack} />
      <main className="ma-scroll ma-scroll--plain">
        <VehiclesList vehicles={vehicles} />
      </main>
    </div>
  );
}

function VehicleDocumentsScreen({ onBack }: { onBack: () => void }) {
  const vehicles = useAppStore((s) => s.vehicles);
  return (
    <div className="ma-screen ma-screen--gray">
      <SubHeader title="Vehicle Documents" subtitle="Registration, insurance and service dates" onBack={onBack} />
      <main className="ma-scroll ma-scroll--plain">
        <div className="ma-list">
          {vehicles.map((v) => (
            <div key={v.id} className="ma-bookcard" style={{ margin: 0 }}>
              <div className="ma-carrow" style={{ borderBottom: '1px solid #e6ecf5' }}>
                <img src={v.imageUrl} alt={v.name} />
                <div>
                  <strong>{v.name}</strong>
                  <span>{v.plate} · {v.vin}</span>
                </div>
              </div>
              <div className="ma-summary-row"><span>Registration expiry</span><span>{v.documents.registrationExpiry}</span></div>
              <div className="ma-summary-row"><span>Insurance expiry</span><span>{v.documents.insuranceExpiry}</span></div>
              <div className="ma-summary-row"><span>Last service</span><span>{v.documents.lastServiceDate}</span></div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

/* ====================================================================== */
/* Vehicle Inspection                                                     */
/* ====================================================================== */
function InspectionScreen({ onBack }: { onBack: () => void }) {
  const vehicles = useAppStore((s) => s.vehicles);
  const bookings = useAppStore((s) => s.bookings);
  const completeInspection = useAppStore((s) => s.completeInspection);
  const showToast = useAppStore((s) => s.showToast);

  const [selected,setSelected]=useState('')
  const eligible=bookings.filter(b=>['Confirmed','Active'].includes(b.status))
  const booking = mobileWP ? eligible.find(b=>b.id===selected)??eligible[0] : bookings[0];
  const vehicle = vehicles.find((v) => v.id === booking?.vehicleId) ?? vehicles[0];

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [mileage, setMileage] = useState(String(vehicle?.mileage ?? 42560));
  const [fuel, setFuel] = useState(80);
  const [condition, setCondition] = useState<InspectionCondition>('Good');
  const [notes, setNotes] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [processing,setProcessing]=useState(false)
  const [done, setDone] = useState(false);

  const addPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (mobileWP) {
      if (processing || photos.length >= 6) return setFailure('Attach up to six photos.')
      setFailure('')
      setProcessing(true)
      const url = URL.createObjectURL(file)
      try {
        const img = new Image()
        img.src = url
        await img.decode()
        const canvas = document.createElement('canvas')
        const scale = Math.min(1, 1280 / Math.max(img.width,img.height))
        canvas.width = Math.round(img.width*scale)
        canvas.height = Math.round(img.height*scale)
        const ctx = canvas.getContext('2d')
        if (!ctx) throw new Error()
        ctx.drawImage(img,0,0,canvas.width,canvas.height)
        const data = canvas.toDataURL('image/jpeg',0.8)
        setPhotos(p=>[...p,data])
      } catch { setFailure('Could not read photo. Select a JPEG or PNG.') }
      finally { URL.revokeObjectURL(url); setProcessing(false) }
      return
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setPhotos((p) => [...p, reader.result as string]);
    };
    reader.readAsDataURL(file);
  };

  const [failure,setFailure]=useState('')
  const [saving,setSaving]=useState(false)
  const finish = async () => {
    if(mobileWP){
      if(!booking||!vehicle||booking.vehicleId!==vehicle.id)return setFailure('Select an active or confirmed booking.')
      if(!mileage.trim()||!Number.isInteger(Number(mileage))||Number(mileage)<0)return setFailure('Enter a valid mileage.')
      setSaving(true)
      try{
        const stage=booking.status==='Active'?'Return':'Pickup'
        await wp.inspect({bookingId:booking.id,vehicleId:booking.vehicleId,stage,mileage:Number(mileage),fuelLevel:fuel,condition,notes,photos})
        useAppStore.setState(s=>({bookings:s.bookings.map(b=>b.id===booking.id?{...b,status:stage==='Pickup'?'Active':'Completed',inspectionStatus:'Completed'}:b)}))
        setDone(true)
      }catch(err){setFailure(String(err))}
      finally{setSaving(false)}
      return
    }
    if (booking && vehicle) {
      completeInspection({
        bookingId: booking.id,
        vehicleId: vehicle.id,
        inspectorName: 'Staff',
        stage: 'Pickup',
        mileage: Number(mileage) || vehicle.mileage,
        fuelLevel: fuel,
        condition,
        notes,
        photos,
      });
    } else {
      showToast({ title: 'Inspection saved', description: `Condition: ${condition} · Fuel ${fuel}%`, variant: 'success' });
    }
    setDone(true);
  };

  if (done) {
    return (
      <div className="ma-screen" style={{ background: '#fff' }}>
        <main className="ma-confirm">
          <div className="ma-confirm__icon"><Check size={40} strokeWidth={3} /></div>
          <h1 className="ma-h1" style={{ marginTop: 18 }}>Inspection Complete!</h1>
          <p className="ma-sub" style={{ marginTop: 6 }}>
            {vehicle?.name} · {mileage} mi · Fuel {fuel}% · {condition}
          </p>
          <div style={{ width: '100%', marginTop: 22 }}>
            <button type="button" className="ma-btn" onClick={onBack}>Back to Dashboard</button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="ma-screen" style={{ paddingBottom: 92 }}>
      <SubHeader title="Vehicle Inspection" onBack={onBack} />
      <Stepper steps={['Pickup', 'Condition', 'Photos', 'Complete']} current={step} />

      <main className="ma-scroll ma-scroll--plain" style={{ paddingBottom: 96 }}>
        {failure&&<p role="alert">{failure}</p>}
        {mobileWP&&step===1&&<select aria-label="Booking" className="ma-input" value={booking?.id??''} onChange={e=>{setSelected(e.target.value);setMileage('');setPhotos([]);setNotes('')}}>
          {!eligible.length&&<option>No confirmed or active bookings</option>}
          {eligible.map(b=><option key={b.id} value={b.id}>{b.id} · {b.status==='Active'?'Return':'Pickup'}</option>)}
        </select>}
        {vehicle && (!mobileWP||booking) && (
          <div className="ma-bookcard"  style={{ marginTop: 4 }}>
            <div className="ma-carrow" style={{ borderBottom: 'none', paddingBottom: 0 }}>
              <img src={vehicle.imageUrl} alt={vehicle.name} />
              <div>
                <strong>{vehicle.name}</strong>
                <span>{booking?.id ?? '#YP-4278'} · {vehicle.plate}</span>
              </div>
            </div>
          </div>
        )}

        {step === 1 && (
          <>
            <div className="ma-bookcard" style={{ marginTop: 12 }}>
              <div className="ma-field">
                <label className="ma-label" htmlFor="insp-mileage">Current Mileage *</label>
                <div className="ma-inputwrap">
                  <Gauge size={17} />
                  <input
                    id="insp-mileage"
                    className="ma-input ma-input--icon"
                    inputMode="numeric"
                    value={mileage}
                    onChange={(e) => setMileage(e.target.value.replace(/[^\d]/g, ''))}
                  />
                </div>
                <p className="ma-tiny">miles on the odometer</p>
              </div>
              <div className="ma-field" style={{ marginTop: 14 }}>
                <label className="ma-label" htmlFor="insp-fuel">
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}><Fuel size={14} /> Fuel Level *</span>
                </label>
                <input
                  id="insp-fuel"
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={fuel}
                  onChange={(e) => setFuel(Number(e.target.value))}
                  className="ma-slider"
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#64748b' }}>
                  <span>0%</span>
                  <strong style={{ color: '#0b1f4b' }}>{fuel}%</strong>
                  <span>100%</span>
                </div>
              </div>
            </div>

            <div className="ma-pad" style={{ marginTop: 16 }}>
              <p className="ma-label" style={{ marginBottom: 8 }}>Vehicle Condition</p>
              <div className="ma-condgrid">
                {(
                  [
                    ['Good', CheckCircle2],
                    ['Minor Issue', AlertCircle],
                    ['Damage', XCircle],
                  ] as const
                ).map(([value, Icon]) => (
                  <button
                    key={value}
                    type="button"
                    className={`ma-cond ${condition === value ? 'is-active' : ''}`}
                    onClick={() => setCondition(value)}
                    aria-pressed={condition === value}
                  >
                    <Icon size={18} />
                    {value}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        {step === 2 && (
          <div className="ma-bookcard" style={{ marginTop: 12 }}>
            <h3 className="ma-bookcard__title">Condition Notes</h3>
            <textarea
              className="ma-input"
              style={{ height: 110, padding: 12, resize: 'vertical' }}
              placeholder="Describe any existing scratches, dents or interior wear..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              aria-label="Condition notes"
            />
            <p className="ma-sub" style={{ marginTop: 8 }}>Selected condition: <strong>{condition}</strong> · Fuel {fuel}%</p>
          </div>
        )}

        {step === 3 && (
          <div className="ma-bookcard" style={{ marginTop: 12 }}>
            <h3 className="ma-bookcard__title">Inspection Photos</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
              {photos.map((src, i) => (
                <img key={i} src={src} alt={`Inspection photo ${i + 1}`} style={{ width: '100%', height: 78, objectFit: 'cover', borderRadius: 10 }} />
              ))}
              <label className="ma-uploadrow" style={{ flexDirection: 'column', justifyContent: 'center', height: 78, padding: 8, textAlign: 'center' }}>
                <Upload size={18} />
                <span style={{ fontSize: 10.5 }}>Add Photo</span>
                <input type="file" accept="image/*" hidden onChange={addPhoto} />
              </label>
            </div>
            <p className="ma-tiny" style={{ marginTop: 8 }}>Capture odometer, fuel gauge and all four corners.</p>
          </div>
        )}

        {step === 4 && (
          <div className="ma-bookcard" style={{ marginTop: 12 }}>
            <h3 className="ma-bookcard__title">Review &amp; Complete</h3>
            <div className="ma-summary-row"><span>Vehicle</span><span>{vehicle?.name}</span></div>
            <div className="ma-summary-row"><span>Mileage</span><span>{Number(mileage).toLocaleString()} mi</span></div>
            <div className="ma-summary-row"><span>Fuel level</span><span>{fuel}%</span></div>
            <div className="ma-summary-row"><span>Condition</span><span>{condition}</span></div>
            <div className="ma-summary-row"><span>Photos</span><span>{photos.length}</span></div>
            {notes && <p className="ma-sub" style={{ marginTop: 8 }}>{notes}</p>}
          </div>
        )}
      </main>

      <div className="ma-stickycta">
        {step < 4 ? (
          <button type="button" className="ma-btn" disabled={processing || (mobileWP && !booking)} onClick={() => setStep((step + 1) as 2 | 3 | 4)}>Next</button>
        ) : (
          <button type="button" className="ma-btn" disabled={saving} onClick={finish}>Complete Inspection</button>
        )}
      </div>
    </div>
  );
}
