"use client";

import * as React from "react";
import {
  Activity,
  Car,
  Clock,
  Crosshair,
  Gauge,
  MapPin,
  Navigation,
  Wifi,
} from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@admin3/components/ui/card";
import { useAppStore } from "@/store/useAppStore";
import { formatCurrency } from "@/lib/utils";
import type { Vehicle } from "@/lib/types";

import { PageHeader, StatusBadge } from "../_components/view-kit";

const LAT_MIN = 25.72;
const LAT_MAX = 25.83;
const LNG_MIN = -80.3;
const LNG_MAX = -80.1;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function markerPosition(vehicle: Vehicle): { left: number; top: number } {
  const { lat, lng } = vehicle.gps;
  return {
    left: clamp(((lng - LNG_MIN) / (LNG_MAX - LNG_MIN)) * 100, 5, 95),
    top: clamp(((LAT_MAX - lat) / (LAT_MAX - LAT_MIN)) * 100, 7, 93),
  };
}

function MiamiMapBackdrop() {
  return (
    <svg
      viewBox="0 0 600 400"
      preserveAspectRatio="none"
      className="absolute inset-0 h-full w-full"
      aria-hidden="true"
    >
      <rect width="600" height="400" fill="#dbeafe" />
      {/* Mainland */}
      <path
        d="M0 0 H395 L372 60 L390 118 L350 182 L378 250 L342 322 L368 400 H0 Z"
        fill="#f8fafc"
        stroke="#dbe6f7"
        strokeWidth="2"
      />
      {/* Miami Beach barrier island */}
      <path
        d="M498 0 H548 L560 88 L544 172 L562 260 L538 340 L548 400 H492 L476 322 L494 250 L474 168 L492 84 Z"
        fill="#f1f7ff"
        stroke="#d3e2f8"
        strokeWidth="2"
      />
      {/* Key Biscayne */}
      <path
        d="M430 320 L476 312 L488 356 L454 384 L424 356 Z"
        fill="#eef6ff"
        stroke="#d3e2f8"
        strokeWidth="2"
      />
      {/* Roads */}
      <g stroke="#dbe6f7" strokeWidth="5" fill="none" strokeLinecap="round">
        <path d="M0 74 H378" />
        <path d="M0 160 H372" />
        <path d="M0 252 H358" />
        <path d="M0 332 H352" />
        <path d="M90 0 L104 400" />
        <path d="M214 0 L198 400" />
        <path d="M310 0 L288 400" />
      </g>
      <g stroke="#c7dbf7" strokeWidth="2.5" fill="none" strokeLinecap="round">
        <path d="M380 90 H496" />
        <path d="M368 214 H494" />
        <path d="M346 300 H546" />
      </g>
      <g fill="#93b4e8" fontSize="11" fontWeight="700" fontFamily="ui-sans-serif, system-ui">
        <text x="28" y="152">MAINLAND MIAMI</text>
        <text x="500" y="196" transform="rotate(90 500 196)">
          MIAMI BEACH
        </text>
        <text x="150" y="368" fill="#7da3de">
          BISCAYNE BAY
        </text>
      </g>
    </svg>
  );
}

export function GpsView() {
  const vehicles = useAppStore((s) => s.vehicles);
  const [selectedId, setSelectedId] = React.useState<string>(vehicles[0]?.id ?? "");

  const selected =
    vehicles.find((v) => v.id === selectedId) ?? vehicles[0];

  const moving = vehicles.filter((v) => v.gps.speedMph > 0);
  const parked = vehicles.filter((v) => v.gps.speedMph === 0);
  const avgSpeed = moving.length
    ? Math.round(moving.reduce((sum, v) => sum + v.gps.speedMph, 0) / moving.length)
    : 0;

  return (
    <div className="@container/main flex flex-col gap-4 md:gap-6">
      <PageHeader
        title="GPS Tracking"
        description="Live unit telemetry, speed, location & parking status across Miami — select any vehicle to inspect heading and last ping."
      >
        <span className="inline-flex h-8 items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-500/10 px-3 text-xs font-semibold text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-400/10 dark:text-emerald-300">
          <span className="relative flex size-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
          </span>
          Live telemetry
        </span>
      </PageHeader>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="py-4">
          <CardContent className="flex items-center gap-3 px-4">
            <span className="flex size-9 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400">
              <Wifi className="size-4.5" />
            </span>
            <div>
              <p className="text-muted-foreground text-xs font-medium">Connected units</p>
              <p className="text-xl font-bold">
                {vehicles.length}/{vehicles.length}
              </p>
            </div>
          </CardContent>
        </Card>
        <Card className="py-4">
          <CardContent className="flex items-center gap-3 px-4">
            <span className="flex size-9 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <Navigation className="size-4.5" />
            </span>
            <div>
              <p className="text-muted-foreground text-xs font-medium">Moving</p>
              <p className="text-xl font-bold">{moving.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="py-4">
          <CardContent className="flex items-center gap-3 px-4">
            <span className="flex size-9 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <MapPin className="size-4.5" />
            </span>
            <div>
              <p className="text-muted-foreground text-xs font-medium">Parked</p>
              <p className="text-xl font-bold">{parked.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="py-4">
          <CardContent className="flex items-center gap-3 px-4">
            <span className="flex size-9 items-center justify-center rounded-lg bg-slate-500/10 text-slate-700 dark:text-slate-200">
              <Gauge className="size-4.5" />
            </span>
            <div>
              <p className="text-muted-foreground text-xs font-medium">Avg moving speed</p>
              <p className="text-xl font-bold">{avgSpeed} mph</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.55fr_1fr]">
        <Card className="overflow-hidden">
          <CardHeader>
            <CardTitle>Live Miami Fleet Map</CardTitle>
            <CardDescription>
              {vehicles.length} vehicles streaming GPS to the Nextkeysauto operations desk
            </CardDescription>
          </CardHeader>
          <CardContent className="px-4 md:px-6">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border bg-[#dbeafe]">
              <MiamiMapBackdrop />
              <div className="absolute inset-0">
                {vehicles.map((vehicle) => {
                  const pos = markerPosition(vehicle);
                  const isSelected = vehicle.id === selected?.id;
                  const isMoving = vehicle.gps.speedMph > 0;
                  return (
                    <button
                      key={vehicle.id}
                      type="button"
                      onClick={() => setSelectedId(vehicle.id)}
                      style={{ left: `${pos.left}%`, top: `${pos.top}%` }}
                      aria-label={`${vehicle.name} · ${vehicle.plate} · ${vehicle.gps.speedMph} mph`}
                      className="group absolute z-10 -translate-x-1/2 -translate-y-1/2"
                    >
                      {isMoving && (
                        <span className="absolute -inset-2 animate-ping rounded-full bg-emerald-400/40" />
                      )}
                      <span
                        className={`relative flex size-7 items-center justify-center rounded-full border-2 border-white shadow-md transition-transform group-hover:scale-110 ${
                          isSelected
                            ? "scale-125 bg-[#0B1F4B] text-white ring-4 ring-[#1D5BFF]/35"
                            : isMoving
                              ? "bg-emerald-500 text-white"
                              : "bg-[#1D5BFF] text-white"
                        }`}
                      >
                        <Car className="size-3.5" />
                      </span>
                      <span
                        className={`pointer-events-none absolute top-full left-1/2 mt-1.5 -translate-x-1/2 rounded-md bg-[#0B1F4B] px-1.5 py-0.5 font-mono text-[9px] font-semibold whitespace-nowrap text-white shadow-sm ${
                          isSelected ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                        }`}
                      >
                        {vehicle.plate}
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="absolute bottom-3 left-3 flex flex-wrap items-center gap-3 rounded-lg bg-white/92 px-3 py-2 text-[11px] font-semibold text-slate-700 shadow-sm backdrop-blur">
                <span className="inline-flex items-center gap-1.5">
                  <span className="size-2.5 rounded-full bg-emerald-500" />
                  Moving
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="size-2.5 rounded-full bg-[#1D5BFF]" />
                  Parked / ready
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="size-2.5 rounded-full bg-[#0B1F4B] ring-2 ring-[#1D5BFF]/35" />
                  Selected
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-4">
          {selected && (
            <Card className="overflow-hidden">
              <div className="relative aspect-[16/8] overflow-hidden bg-[#0B1F4B]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={selected.imageUrl}
                  alt={selected.name}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#071533]/85 via-transparent to-transparent" />
                <div className="absolute right-3 bottom-3 left-3 flex items-end justify-between gap-2 text-white">
                  <div>
                    <p className="text-sm font-bold">
                      {selected.name}
                    </p>
                    <p className="font-mono text-[11px] text-white/75">
                      {selected.plate} · {selected.vin.slice(-6)}
                    </p>
                  </div>
                  <StatusBadge status={selected.status} />
                </div>
              </div>
              <CardContent className="grid gap-3 px-4 md:px-5">
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-muted/60 rounded-lg p-3">
                    <p className="text-muted-foreground flex items-center gap-1.5 text-[11px] font-medium">
                      <Gauge className="size-3.5" />
                      Speed
                    </p>
                    <p className="mt-1 text-lg font-bold tabular-nums">
                      {selected.gps.speedMph} mph
                    </p>
                  </div>
                  <div className="bg-muted/60 rounded-lg p-3">
                    <p className="text-muted-foreground flex items-center gap-1.5 text-[11px] font-medium">
                      <Clock className="size-3.5" />
                      Last ping
                    </p>
                    <p className="mt-1 text-lg font-bold">{selected.gps.lastPing}</p>
                  </div>
                </div>
                <div className="space-y-1.5 text-sm">
                  <p className="flex items-start gap-2">
                    <Navigation className="mt-0.5 size-4 shrink-0 text-[#1D5BFF]" />
                    <span className="font-medium">{selected.gps.heading}</span>
                  </p>
                  <p className="text-muted-foreground flex items-start gap-2 text-xs">
                    <MapPin className="mt-0.5 size-3.5 shrink-0" />
                    {selected.gps.address}
                  </p>
                </div>
                <div className="text-muted-foreground flex items-center justify-between border-t pt-3 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-mono">
                    <Crosshair className="size-3.5" />
                    {selected.gps.lat.toFixed(4)}, {selected.gps.lng.toFixed(4)}
                  </span>
                  <span>{formatCurrency(selected.weeklyPrice, false)}/wk</span>
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-sm">
                <Activity className="size-4 text-[#1D5BFF]" />
                Telemetry feed
              </CardTitle>
              <CardDescription>Tap a unit to highlight it on the map</CardDescription>
            </CardHeader>
            <CardContent className="space-y-1.5 px-3 md:px-4">
              {vehicles.map((vehicle) => {
                const isSelected = vehicle.id === selected?.id;
                const isMoving = vehicle.gps.speedMph > 0;
                return (
                  <button
                    key={vehicle.id}
                    type="button"
                    onClick={() => setSelectedId(vehicle.id)}
                    className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors ${
                      isSelected
                        ? "bg-[#0B1F4B] text-white"
                        : "hover:bg-muted"
                    }`}
                  >
                    <span
                      className={`size-2 shrink-0 rounded-full ${
                        isMoving ? "bg-emerald-500" : "bg-[#1D5BFF]"
                      }`}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-semibold">
                        {vehicle.name}
                      </span>
                      <span
                        className={`block truncate text-[11px] ${
                          isSelected ? "text-white/65" : "text-muted-foreground"
                        }`}
                      >
                        {vehicle.gps.heading}
                      </span>
                    </span>
                    <span className="shrink-0 text-right">
                      <span className="block text-xs font-bold tabular-nums">
                        {vehicle.gps.speedMph} mph
                      </span>
                      <span
                        className={`block text-[10px] ${
                          isSelected ? "text-white/65" : "text-muted-foreground"
                        }`}
                      >
                        {vehicle.gps.lastPing}
                      </span>
                    </span>
                  </button>
                );
              })}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
