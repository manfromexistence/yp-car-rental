'use client';

import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Camera,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Upload,
} from 'lucide-react';
import { useOps, record, maintenance } from '@/store/operations';
import { useAppStore } from '@/store/useAppStore';
import { inspectionSchema } from '@/lib/schemas';
import { VehicleImage } from '@/components/shell/VehicleImage';
import { Button, Card, Input, Label } from '@/components/ui/primitives';
import { cn } from '@/lib/utils';
import type { Booking, InspectionCondition } from '@/lib/types';

export function InspectionStepper({
  booking,
  onBack,
  onCompleted,
}: {
  booking: Booking;
  onBack: () => void;
  onCompleted: () => void;
}) {
  const vehicles = useAppStore((s) => s.vehicles);
  const completeInspection = useAppStore((s) => s.completeInspection);
  const viewMode = useAppStore((s) => s.viewMode);

  const vehicle = vehicles.find((v) => v.id === booking.vehicleId);

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [mileage, setMileage] = useState(String(vehicle?.mileage ?? 42560));
  const [fuelLevel, setFuelLevel] = useState(80);
  const [condition, setCondition] = useState<InspectionCondition>('Good');
  const [notes, setNotes] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (
      !['image/jpeg', 'image/png', 'image/webp'].includes(file.type) ||
      file.size > 450000 ||
      photos.length >= 4
    ) {
      setError('Use up to four JPEG, PNG or WebP files under 450 KB each.');
      return;
    }
    const used =
      JSON.stringify(useAppStore.getState()).length + photos.reduce((size, p) => size + p.length, 0);
    if (used + file.size * 1.4 > 3900000) {
      setError('Photo storage is full for this preview.');
      return;
    }
    setError(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotos((prev) => [...prev, reader.result as string]);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleComplete = () => {
    if (!['Confirmed', 'Active'].includes(booking.status)) {
      setError('Confirm the booking before pickup.');
      setStep(1);
      return;
    }
    const parsed = inspectionSchema.safeParse({
      mileage: Number(mileage.replace(/,/g, '')),
      fuelLevel,
      condition,
      notes,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Please review inspection fields.');
      setStep(1);
      return;
    }
    setError(null);
    completeInspection({
      stage: booking.status === 'Active' ? 'Return' : 'Pickup',
      bookingId: booking.id,
      vehicleId: booking.vehicleId,
      inspectorName:
        useOps.getState().tasks.find((t) => t.module === 'My account')?.title ??
        booking.assignedStaff ??
        'Staff',
      mileage: parsed.data.mileage,
      fuelLevel: parsed.data.fuelLevel,
      condition: parsed.data.condition,
      notes: parsed.data.notes ?? '',
      photos,
    });
    if (parsed.data.condition === 'Damage') maintenance(booking.vehicleId, true);
    record(
      booking.id +
        ' · ' +
        (booking.status === 'Active' ? 'Return' : 'Pickup') +
        ' inspection · ' +
        photos.length +
        ' photos',
    );
    onCompleted();
  };

  const STEPS = [
    { num: 1, label: booking.status === 'Active' ? 'Return' : 'Pickup' },
    { num: 2, label: 'Condition' },
    { num: 3, label: 'Photos' },
    { num: 4, label: 'Complete' },
  ];

  return (
    <div className={cn('space-y-4 pb-6', viewMode === 'desktop' ? 'mx-auto max-w-2xl' : 'px-4 pt-3')}>
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => (step === 1 ? onBack() : setStep((prev) => (prev - 1) as 1 | 2 | 3 | 4))}
          aria-label="Go back"
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E6ECF5] bg-white text-[#0F172A] hover:bg-[#F5F7FB]"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="text-lg font-extrabold text-[#0B1F4B]">
          {booking.status === 'Active' ? 'Return' : 'Pickup'} Inspection
        </h1>
      </div>

      {/* 4-Step Stepper */}
      <div className="flex items-center justify-between px-1" aria-label="Inspection steps">
        {STEPS.map((s, idx) => {
          const active = step === s.num;
          const done = step > s.num;
          return (
            <React.Fragment key={s.num}>
              <div className="flex flex-col items-center gap-1">
                <div
                  className={cn(
                    'flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold tabular-nums',
                    active && 'bg-[#1D5BFF] text-white',
                    done && 'bg-[#10B981] text-white',
                    !active && !done && 'bg-[#E2E8F0] text-[#64748B]',
                  )}
                >
                  {done ? <Check className="h-3.5 w-3.5" /> : s.num}
                </div>
                <span
                  className={cn('text-[10px] font-semibold', active ? 'text-[#1D5BFF]' : 'text-[#64748B]')}
                >
                  {s.label}
                </span>
              </div>
              {idx < 3 && (
                <div
                  className={cn(
                    'mb-4 h-[2px] flex-1 mx-1.5 rounded-full',
                    step > s.num ? 'bg-[#10B981]' : 'bg-[#E2E8F0]',
                  )}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>

      {/* Vehicle Banner */}
      <Card className="flex items-center gap-3 p-3">
        <VehicleImage
          src={vehicle?.imageUrl}
          alt={booking.vehicleName}
          category={vehicle?.category}
          className="h-14 w-20 shrink-0 rounded-xl"
        />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold text-[#0F172A]">{booking.vehicleName}</p>
          <p className="font-mono text-xs text-[#64748B] tabular-nums">
            Booking {booking.id} · {booking.customerName}
          </p>
        </div>
      </Card>

      {error && (
        <p className="rounded-xl bg-[#FEF2F2] px-3 py-2 text-xs font-semibold text-[#EF4444]">{error}</p>
      )}

      {/* STEP 1: PICKUP (Mileage, Fuel Slider, Quick Condition) */}
      {step === 1 && (
        <Card className="space-y-5 p-4">
          <div>
            <Label htmlFor="insp-mileage">Current Mileage *</Label>
            <div className="relative mt-1.5">
              <Input
                id="insp-mileage"
                value={mileage}
                onChange={(e) => setMileage(e.target.value)}
                inputMode="numeric"
                className="pr-10 font-semibold tabular-nums"
              />
              <span className="pointer-events-none absolute right-3.5 top-3 text-xs font-semibold text-[#64748B]">
                mi
              </span>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <Label htmlFor="insp-fuel">Fuel Level *</Label>
              <span className="text-sm font-extrabold text-[#0B1F4B] tabular-nums">{fuelLevel}%</span>
            </div>
            <div className="relative mt-2.5 h-3 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
              <div
                className={cn(
                  'h-full rounded-full transition-all',
                  fuelLevel >= 50 ? 'bg-[#10B981]' : fuelLevel >= 25 ? 'bg-[#F59E0B]' : 'bg-[#EF4444]',
                )}
                style={{ width: `${fuelLevel}%` }}
              />
            </div>
            <input
              id="insp-fuel"
              type="range"
              min={0}
              max={100}
              step={5}
              value={fuelLevel}
              onChange={(e) => setFuelLevel(Number(e.target.value))}
              aria-label="Fuel level percentage"
              className="mt-2 w-full cursor-pointer accent-[#10B981]"
            />
          </div>

          <div>
            <Label>Vehicle Condition</Label>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {(
                [
                  {
                    id: 'Good',
                    icon: CheckCircle2,
                    color: 'text-[#10B981]',
                    border: 'border-[#10B981] bg-[#ECFDF5]',
                  },
                  {
                    id: 'Minor Issue',
                    icon: AlertTriangle,
                    color: 'text-[#F59E0B]',
                    border: 'border-[#F59E0B] bg-[#FFFBEB]',
                  },
                  {
                    id: 'Damage',
                    icon: AlertTriangle,
                    color: 'text-[#EF4444]',
                    border: 'border-[#EF4444] bg-[#FEF2F2]',
                  },
                ] as const
              ).map((item) => {
                const Icon = item.icon;
                const active = condition === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setCondition(item.id)}
                    className={cn(
                      'flex flex-col items-center justify-center gap-1.5 rounded-xl border p-3 text-center transition-all',
                      active ? item.border : 'border-[#E6ECF5] bg-white hover:bg-[#F8FAFC]',
                    )}
                  >
                    <Icon className={cn('h-5 w-5', active ? item.color : 'text-[#94A3B8]')} />
                    <span className="text-[11px] font-bold text-[#0F172A]">{item.id}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <Button size="lg" className="w-full" onClick={() => setStep(2)}>
            Next
          </Button>
        </Card>
      )}

      {/* STEP 2: CONDITION NOTES */}
      {step === 2 && (
        <Card className="space-y-4 p-4">
          <h2 className="text-sm font-bold text-[#0F172A]">Exterior &amp; Interior Check</h2>
          <div className="space-y-2 text-xs text-[#334155]">
            {[
              'Tires, rims & pressure verified',
              'Windshield, mirrors & wipers intact',
              'Cabin clean & odor-free',
              'Headlights, brake lights & horn working',
            ].map((check) => (
              <label
                key={check}
                className="flex items-center gap-2.5 rounded-xl border border-[#E6ECF5] bg-[#F8FAFC] p-3"
              >
                <input type="checkbox" defaultChecked className="h-4 w-4 accent-[#1D5BFF]" />
                <span className="font-medium">{check}</span>
              </label>
            ))}
          </div>

          <div>
            <Label htmlFor="insp-notes">Inspector Notes (Optional)</Label>
            <textarea
              id="insp-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Document any scratches, dents, or missing accessories..."
              className="mt-1.5 w-full rounded-xl border border-[#E6ECF5] bg-white p-3 text-xs text-[#0F172A] outline-none focus:border-[#1D5BFF] focus:ring-2 focus:ring-[#1D5BFF]/15"
            />
          </div>

          <Button size="lg" className="w-full" onClick={() => setStep(3)}>
            Next: Photos
          </Button>
        </Card>
      )}

      {/* STEP 3: PHOTOS */}
      {step === 3 && (
        <Card className="space-y-4 p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#0F172A]">Inspection Photos</h2>
            <span className="text-xs font-semibold text-[#64748B] tabular-nums">
              {photos.length} attached
            </span>
          </div>

          <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-6 text-center transition-colors hover:border-[#1D5BFF]">
            <input type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EBF1FF] text-[#1D5BFF]">
              <Camera className="h-6 w-6" />
            </div>
            <p className="text-xs font-bold text-[#0F172A]">Add Walkaround Photo</p>
            <p className="text-[11px] text-[#64748B]">Capture front, rear, sides, and odometer</p>
            <span className="mt-1 inline-flex items-center gap-1 rounded-lg bg-white px-3 py-1.5 text-[11px] font-semibold text-[#1D5BFF] shadow-sm border border-[#E6ECF5]">
              <Upload className="h-3.5 w-3.5" /> Choose Photo
            </span>
          </label>

          {photos.length > 0 && (
            <div className="grid grid-cols-3 gap-2">
              {photos.map((url, idx) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={idx}
                  src={url}
                  alt={`Inspection capture ${idx + 1}`}
                  className="h-20 w-full rounded-xl border border-[#E6ECF5] object-cover"
                />
              ))}
            </div>
          )}

          <Button size="lg" className="w-full" onClick={() => setStep(4)}>
            Review &amp; Complete
          </Button>
        </Card>
      )}

      {/* STEP 4: COMPLETE */}
      {step === 4 && (
        <Card className="space-y-4 p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#ECFDF5] text-[#10B981]">
              <ClipboardCheck className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#0F172A]">Ready to Submit</h2>
              <p className="text-xs text-[#64748B]">Updates Admin &amp; Customer immediately</p>
            </div>
          </div>

          <div className="space-y-2 rounded-xl bg-[#F8FAFC] p-3.5 text-xs">
            <div className="flex justify-between">
              <span className="text-[#64748B]">Booking</span>
              <span className="font-mono font-bold text-[#0F172A]">{booking.id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#64748B]">Odometer</span>
              <span className="font-bold tabular-nums">
                {Number(mileage.replace(/,/g, '')).toLocaleString()} mi
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#64748B]">Fuel Level</span>
              <span className="font-bold tabular-nums">{fuelLevel}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#64748B]">Condition</span>
              <span
                className={cn(
                  'font-bold',
                  condition === 'Good'
                    ? 'text-[#10B981]'
                    : condition === 'Minor Issue'
                      ? 'text-[#F59E0B]'
                      : 'text-[#EF4444]',
                )}
              >
                {condition}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#64748B]">Photos</span>
              <span className="font-bold tabular-nums">{photos.length}</span>
            </div>
          </div>

          <Button size="lg" className="w-full" onClick={handleComplete}>
            Complete Inspection
          </Button>
        </Card>
      )}
    </div>
  );
}
