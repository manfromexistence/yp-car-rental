'use client';

import React, { useState } from 'react';
import { Navigation, MapPin, Gauge } from 'lucide-react';
import { Card } from '@/components/ui/primitives';
import { cn } from '@/lib/utils';
import type { Vehicle } from '@/lib/types';

export function GpsMapMock({ vehicles }: { vehicles: Vehicle[] }) {
  const [selectedId, setSelectedId] = useState(vehicles[0]?.id ?? '');
  const selected = vehicles.find((v) => v.id === selectedId) ?? vehicles[0];

  // Deterministic pin placement across Miami metro grid
  const getPinPosition = (v: Vehicle, idx: number) => {
    const x = 18 + ((idx * 23 + Math.round(Math.abs(v.gps.lng * 100))) % 64);
    const y = 18 + ((idx * 19 + Math.round(Math.abs(v.gps.lat * 100))) % 58);
    return { left: `${x}%`, top: `${y}%` };
  };

  return (
    <div className="space-y-4">
      <Card className="relative h-60 overflow-hidden bg-gradient-to-br from-[#0E2452] via-[#13316B] to-[#0B1F4B] p-0 text-white">
        {/* Stylized Miami Grid Lines */}
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(255,255,255,0.28) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.28) 1px, transparent 1px)',
            backgroundSize: '36px 36px',
          }}
        />
        <div className="absolute left-3 top-3 rounded-lg bg-[#0B1F4B]/80 px-2.5 py-1 text-[11px] font-semibold backdrop-blur-sm">
          Miami Metro Fleet · Simulated Telemetry
        </div>

        {/* Interactive Vehicle Pins */}
        {vehicles.map((v, idx) => {
          const isSelected = selected?.id === v.id;
          const pos = getPinPosition(v, idx);
          return (
            <button
              key={v.id}
              type="button"
              onClick={() => setSelectedId(v.id)}
              aria-label={`Locate ${v.name}`}
              style={pos}
              className={cn(
                'absolute -translate-x-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full border-2 shadow-lg transition-transform hover:scale-110',
                isSelected
                  ? 'z-20 scale-115 border-white bg-[#1D5BFF] text-white'
                  : v.gps.speedMph > 0
                  ? 'z-10 border-white bg-[#10B981] text-white'
                  : 'z-10 border-white bg-[#F59E0B] text-[#0B1F4B]'
              )}
            >
              <Navigation className="h-3.5 w-3.5" />
            </button>
          );
        })}

        {selected && (
          <div className="absolute bottom-3 left-3 right-3 rounded-xl bg-white/95 p-3 text-[#0F172A] shadow-lg backdrop-blur-sm">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate text-xs font-extrabold">{selected.name}</p>
                <p className="truncate text-[11px] text-[#64748B] flex items-center gap-1">
                  <MapPin className="h-3 w-3 text-[#1D5BFF]" />
                  {selected.gps.address}
                </p>
              </div>
              <div className="text-right shrink-0">
                <p className="flex items-center justify-end gap-1 text-xs font-extrabold text-[#0B1F4B] tabular-nums">
                  <Gauge className="h-3.5 w-3.5 text-[#10B981]" />
                  {selected.gps.speedMph} mph
                </p>
                <p className="text-[10px] text-[#64748B]">{selected.gps.lastPing}</p>
              </div>
            </div>
          </div>
        )}
      </Card>

      <div className="space-y-2">
        {vehicles.map((v) => {
          const active = selected?.id === v.id;
          return (
            <button
              key={v.id}
              type="button"
              onClick={() => setSelectedId(v.id)}
              className={cn(
                'flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition-all',
                active
                  ? 'border-[#1D5BFF] bg-[#EBF1FF]/60'
                  : 'border-[#E6ECF5] bg-white hover:bg-[#F8FAFC]'
              )}
            >
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-[#0F172A]">
                  {v.name} · <span className="font-mono text-[#64748B]">{v.plate}</span>
                </p>
                <p className="truncate text-[11px] text-[#64748B]">{v.gps.heading}</p>
              </div>
              <span
                className={cn(
                  'shrink-0 text-xs font-bold tabular-nums',
                  v.gps.speedMph > 0 ? 'text-[#10B981]' : 'text-[#64748B]'
                )}
              >
                {v.gps.speedMph > 0 ? `${v.gps.speedMph} mph` : 'Parked'}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
