'use client';

import React, { useState } from 'react';
import { vehicleFormSchema } from '@/lib/schemas';
import { Button, Input, Label, Modal } from '@/components/ui/primitives';
import type { Vehicle, VehicleCategory, VehicleStatus } from '@/lib/types';

export function FleetCrudModal({
  open,
  onClose,
  initialVehicle,
  onSave,
}: {
  open: boolean;
  onClose: () => void;
  initialVehicle: Vehicle | null;
  onSave: (vehicle: Vehicle) => void;
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initialVehicle ? 'Edit Vehicle' : 'Add New Vehicle'}
      subtitle="Changes sync instantly with Customer search"
      maxWidth="max-w-lg"
    >
      {open && (
        <FleetCrudForm
          key={initialVehicle?.id ?? 'new-vehicle'}
          initialVehicle={initialVehicle}
          onClose={onClose}
          onSave={onSave}
        />
      )}
    </Modal>
  );
}

function FleetCrudForm({
  initialVehicle,
  onClose,
  onSave,
}: {
  initialVehicle: Vehicle | null;
  onClose: () => void;
  onSave: (vehicle: Vehicle) => void;
}) {
  const [name, setName] = useState(initialVehicle?.name ?? '');
  const [subtitle, setSubtitle] = useState(initialVehicle?.subtitle ?? 'or similar');
  const [category, setCategory] = useState<VehicleCategory>(initialVehicle?.category ?? 'SUV');
  const [year, setYear] = useState(String(initialVehicle?.year ?? 2026));
  const [weeklyPrice, setWeeklyPrice] = useState(String(initialVehicle?.weeklyPrice ?? '389.00'));
  const [seats, setSeats] = useState(String(initialVehicle?.seats ?? 5));
  const [transmission, setTransmission] = useState<'Auto' | 'Manual'>(
    initialVehicle?.transmission ?? 'Auto'
  );
  const [fuel, setFuel] = useState<'Gas' | 'Hybrid' | 'Electric'>(
    initialVehicle?.fuel ?? 'Hybrid'
  );
  const [mpg, setMpg] = useState(String(initialVehicle?.mpg ?? 34));
  const [plate, setPlate] = useState(
    () => initialVehicle?.plate ?? `FL-YP${Math.floor(1000 + Math.random() * 8999)}`
  );
  const [location, setLocation] = useState(initialVehicle?.location ?? 'Miami, FL');
  const [mileage] = useState(String(initialVehicle?.mileage ?? 1200));
  const [status, setStatus] = useState<VehicleStatus>(initialVehicle?.status ?? 'Available');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = vehicleFormSchema.safeParse({
      name,
      subtitle,
      category,
      year: Number(year),
      weeklyPrice: Number(weeklyPrice),
      seats: Number(seats),
      transmission,
      fuel,
      mpg: Number(mpg),
      plate,
      location,
      mileage: Number(mileage),
      status,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Please review all required fields.');
      return;
    }

    const defaultImage =
      parsed.data.category === 'Truck'
        ? '/images/ford-f150.jpg'
        : parsed.data.category === 'Luxury'
        ? '/images/mercedes-eclass.jpg'
        : parsed.data.category === 'SUV'
        ? '/images/hyundai-kona.jpg'
        : '/images/nissan-altima.jpg';

    const saved: Vehicle = {
      id: initialVehicle?.id ?? `veh-${Date.now()}`,
      name: parsed.data.name,
      subtitle: parsed.data.subtitle,
      category: parsed.data.category,
      year: parsed.data.year,
      rating: initialVehicle?.rating ?? 4.9,
      reviews: initialVehicle?.reviews ?? 1,
      weeklyPrice: parsed.data.weeklyPrice,
      seats: parsed.data.seats,
      transmission: parsed.data.transmission,
      fuel: parsed.data.fuel,
      mpg: parsed.data.mpg,
      imageUrl: initialVehicle?.imageUrl ?? defaultImage,
      gallery: initialVehicle?.gallery?.length ? initialVehicle.gallery : [defaultImage],
      plate: parsed.data.plate,
      vin: initialVehicle?.vin ?? `1YP${Date.now().toString().slice(-14)}`,
      mileage: parsed.data.mileage,
      location: parsed.data.location,
      status: parsed.data.status,
      gps: initialVehicle?.gps ?? {
        lat: 25.774,
        lng: -80.193,
        speedMph: 0,
        lastPing: 'Just now',
        heading: 'Parked · Hub Bay',
        address: parsed.data.location,
      },
      documents: initialVehicle?.documents ?? {
        registrationExpiry: '2028-06-30',
        insuranceExpiry: '2028-06-30',
        lastServiceDate: '2026-12-20',
      },
      features: initialVehicle?.features ?? [
        'Apple CarPlay',
        'Backup Camera',
        'Keyless Entry',
        'Adaptive Cruise',
      ],
    };

    onSave(saved);
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
        {error && (
          <p className="rounded-xl bg-[#FEF2F2] px-3 py-2 text-xs font-semibold text-[#EF4444]">
            {error}
          </p>
        )}

        <div className="grid grid-cols-2 gap-3">
          <div className="col-span-2 sm:col-span-1">
            <Label htmlFor="veh-name">Vehicle Name *</Label>
            <Input
              id="veh-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Tesla Model Y"
              className="mt-1"
            />
          </div>
          <div className="col-span-2 sm:col-span-1">
            <Label htmlFor="veh-subtitle">Trim / Subtitle</Label>
            <Input
              id="veh-subtitle"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="Long Range AWD"
              className="mt-1"
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          <div>
            <Label htmlFor="veh-cat">Category</Label>
            <select
              id="veh-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value as VehicleCategory)}
              className="mt-1 h-11 w-full rounded-xl border border-[#E6ECF5] bg-white px-2.5 text-sm outline-none focus:border-[#1D5BFF]"
            >
              <option value="SUV">SUV</option>
              <option value="Sedan">Sedan</option>
              <option value="Luxury">Luxury</option>
              <option value="Truck">Truck</option>
            </select>
          </div>
          <div>
            <Label htmlFor="veh-price">Weekly ($)</Label>
            <Input
              id="veh-price"
              type="number"
              step="0.01"
              value={weeklyPrice}
              onChange={(e) => setWeeklyPrice(e.target.value)}
              className="mt-1 tabular-nums"
            />
          </div>
          <div>
            <Label htmlFor="veh-year">Year</Label>
            <Input
              id="veh-year"
              type="number"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="mt-1 tabular-nums"
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          <div>
            <Label htmlFor="veh-seats">Seats</Label>
            <Input
              id="veh-seats"
              type="number"
              value={seats}
              onChange={(e) => setSeats(e.target.value)}
              className="mt-1 tabular-nums"
            />
          </div>
          <div>
            <Label htmlFor="veh-fuel">Fuel</Label>
            <select
              id="veh-fuel"
              value={fuel}
              onChange={(e) => setFuel(e.target.value as 'Gas' | 'Hybrid' | 'Electric')}
              className="mt-1 h-11 w-full rounded-xl border border-[#E6ECF5] bg-white px-2.5 text-sm outline-none focus:border-[#1D5BFF]"
            >
              <option value="Gas">Gas</option>
              <option value="Hybrid">Hybrid</option>
              <option value="Electric">Electric</option>
            </select>
          </div>
          <div>
            <Label htmlFor="veh-mpg">MPG</Label>
            <Input
              id="veh-mpg"
              type="number"
              value={mpg}
              onChange={(e) => setMpg(e.target.value)}
              className="mt-1 tabular-nums"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <Label htmlFor="veh-plate">License Plate</Label>
            <Input
              id="veh-plate"
              value={plate}
              onChange={(e) => setPlate(e.target.value)}
              className="mt-1 font-mono"
            />
          </div>
          <div>
            <Label htmlFor="veh-status">Status</Label>
            <select
              id="veh-status"
              value={status}
              onChange={(e) => setStatus(e.target.value as VehicleStatus)}
              className="mt-1 h-11 w-full rounded-xl border border-[#E6ECF5] bg-white px-2.5 text-sm outline-none focus:border-[#1D5BFF]"
            >
              <option value="Available">Available</option>
              <option value="Rented">Rented</option>
              <option value="Maintenance">Maintenance</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <Label htmlFor="veh-loc">Location</Label>
            <Input
              id="veh-loc"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="mt-1"
            />
          </div>
          <div>
            <Label htmlFor="veh-trans">Transmission</Label>
            <select
              id="veh-trans"
              value={transmission}
              onChange={(e) => setTransmission(e.target.value as 'Auto' | 'Manual')}
              className="mt-1 h-11 w-full rounded-xl border border-[#E6ECF5] bg-white px-2.5 text-sm outline-none focus:border-[#1D5BFF]"
            >
              <option value="Auto">Auto</option>
              <option value="Manual">Manual</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 pt-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">
            {initialVehicle ? 'Save Changes' : 'Add Vehicle'}
          </Button>
        </div>
      </form>
  );
}
