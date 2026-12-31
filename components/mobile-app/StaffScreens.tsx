"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowLeft,
  Bell,
  Calendar,
  Camera,
  CarFront,
  Check,
  ChevronRight,
  ClipboardCheck,
  Clock,
  FileText,
  Home,
  MoreHorizontal,
  QrCode,
  RotateCcw,
  ShieldAlert,
  Truck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { Vehicle } from "@/lib/types";
import { YpHeaderLockup } from "./Logo";
import { YP_EASE, YP_POP_SPRING, YP_SPRING, YP_STEP_VARIANTS } from "./motion";
import type { InspectionState, ScreenId } from "./types";

const PRIMARY_BTN =
  "flex h-12 w-full items-center justify-center rounded-xl bg-[#0E51D9] px-4 text-[15px] font-semibold text-white shadow-[0_6px_18px_rgba(14,81,217,0.28)] transition active:scale-[0.985] hover:bg-[#0B43B8]";

export function StaffHomeScreen({
  onOpenInspection,
  onNavigate,
  onNotify,
}: {
  onOpenInspection: () => void;
  onNavigate: (screen: ScreenId) => void;
  onNotify: (msg: string) => void;
}) {
  const kpis = [
    {
      label: "Pickups",
      value: 8,
      bg: "bg-[#EAFBF0]",
      iconBg: "bg-emerald-500/15 text-emerald-700",
      icon: Calendar,
    },
    {
      label: "Returns",
      value: 6,
      bg: "bg-[#ECF3FF]",
      iconBg: "bg-[#0E51D9]/15 text-[#0E51D9]",
      icon: RotateCcw,
    },
    {
      label: "Pending",
      value: 3,
      bg: "bg-[#FFF5E6]",
      iconBg: "bg-amber-500/15 text-amber-700",
      icon: Clock,
    },
    {
      label: "Active Rentals",
      value: 12,
      bg: "bg-[#F1EEFF]",
      iconBg: "bg-violet-500/15 text-violet-700",
      icon: CarFront,
    },
  ];

  const rows = [
    {
      label: "Bookings",
      icon: Calendar,
      action: () => onNavigate("customer-bookings"),
    },
    {
      label: "Vehicle Inspections",
      icon: ClipboardCheck,
      action: onOpenInspection,
    },
    {
      label: "Vehicle Documents",
      icon: FileText,
      action: () => onNotify("All 6 fleet insurance & registration cards are current."),
    },
    {
      label: "Fleet Management",
      icon: Truck,
      action: () => onNavigate("vehicle-list"),
    },
  ];

  return (
    <div className="flex h-full w-full flex-col bg-white">
      <header className="flex shrink-0 items-center justify-between px-4 pt-3 pb-2">
        <YpHeaderLockup />
        <button
          type="button"
          onClick={() => onNotify("3 vehicle pickups scheduled before 2:00 PM.")}
          aria-label="Staff notifications"
          className="relative flex size-10 items-center justify-center rounded-full text-[#0B2253] hover:bg-slate-100"
        >
          <Bell className="size-5" />
          <span className="absolute top-2 right-2.5 size-2 rounded-full bg-rose-500 ring-2 ring-white" />
        </button>
      </header>

      <div className="no-scrollbar flex-1 overflow-y-auto px-4 pt-1 pb-4">
        {/* Greeting row */}
        <div className="flex items-center gap-3">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-[#0B2253] text-[15px] font-extrabold text-white">
            ST
          </div>
          <div>
            <h1 className="text-[19px] font-extrabold tracking-tight text-[#0A1633]">
              Hello, Staff
            </h1>
            <p className="text-[12px] font-medium text-slate-500">Operations Team</p>
          </div>
        </div>

        <p className="mt-4 text-[12px] font-semibold text-slate-500 tabular-nums">
          Today, Dec 25, 2026
        </p>

        {/* 2x2 tinted KPI grid */}
        <div className="mt-2.5 grid grid-cols-2 gap-2.5">
          {kpis.map((k, idx) => {
            const Icon = k.icon;
            return (
              <motion.button
                key={k.label}
                type="button"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.26, delay: idx * 0.045, ease: YP_EASE }}
                whileTap={{ scale: 0.96 }}
                onClick={onOpenInspection}
                className={cn(
                  "flex items-center gap-2.5 rounded-2xl px-3 py-3.5 text-left",
                  k.bg
                )}
              >
                <span
                  className={cn(
                    "flex size-9 shrink-0 items-center justify-center rounded-xl",
                    k.iconBg
                  )}
                >
                  <Icon className="size-4" />
                </span>
                <div>
                  <div className="tabular-nums text-[20px] leading-none font-extrabold text-[#0A1633]">
                    {k.value}
                  </div>
                  <div className="mt-1 text-[11px] font-semibold text-slate-600">
                    {k.label}
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Menu rows */}
        <div className="mt-4 divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200/80 bg-white">
          {rows.map((row) => {
            const Icon = row.icon;
            return (
              <button
                key={row.label}
                type="button"
                onClick={row.action}
                className="flex h-14 w-full items-center gap-3 px-4 text-left transition hover:bg-slate-50"
              >
                <Icon className="size-5 shrink-0 text-[#0B2253]" />
                <span className="flex-1 text-[14px] font-bold text-[#0A1633]">
                  {row.label}
                </span>
                <ChevronRight className="size-4 text-slate-400" />
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom Tab Bar with Raised Center QR Button */}
      <nav className="yp-safe-bottom relative flex shrink-0 items-center justify-around border-t border-slate-100 bg-white px-2 pt-2 pb-1.5">
        <button
          type="button"
          onClick={() => onNavigate("staff-home")}
          className="flex min-h-[44px] min-w-[52px] flex-col items-center justify-center gap-0.5 text-[#0E51D9]"
        >
          <Home className="size-5 stroke-[2.4]" />
          <span className="text-[10px] font-bold">Home</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate("customer-bookings")}
          className="flex min-h-[44px] min-w-[52px] flex-col items-center justify-center gap-0.5 text-slate-500 hover:text-slate-800"
        >
          <Calendar className="size-5" />
          <span className="text-[10px] font-medium">Bookings</span>
        </button>

        <motion.button
          type="button"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.92 }}
          transition={YP_POP_SPRING}
          onClick={onOpenInspection}
          aria-label="Scan vehicle QR to inspect"
          className="-mt-6 flex size-13 items-center justify-center rounded-full border-4 border-white bg-[#0E51D9] text-white shadow-[0_8px_20px_rgba(14,81,217,0.4)] hover:bg-[#0B43B8]"
        >
          <QrCode className="size-6" />
        </motion.button>

        <button
          type="button"
          onClick={() => onNavigate("vehicle-list")}
          className="flex min-h-[44px] min-w-[52px] flex-col items-center justify-center gap-0.5 text-slate-500 hover:text-slate-800"
        >
          <CarFront className="size-5" />
          <span className="text-[10px] font-medium">Vehicles</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate("role-select")}
          className="flex min-h-[44px] min-w-[52px] flex-col items-center justify-center gap-0.5 text-slate-500 hover:text-slate-800"
        >
          <MoreHorizontal className="size-5" />
          <span className="text-[10px] font-medium">More</span>
        </button>
      </nav>
    </div>
  );
}

export function StaffInspectionScreen({
  vehicle,
  inspection,
  onChangeInspection,
  onComplete,
  onBack,
}: {
  vehicle: Vehicle;
  inspection: InspectionState;
  onChangeInspection: (patch: Partial<InspectionState>) => void;
  onComplete: () => void;
  onBack: () => void;
}) {
  const [stepDir, setStepDir] = React.useState<1 | -1>(1);
  const goToStep = (next: 1 | 2 | 3 | 4) => {
    if (next === inspection.step) return;
    setStepDir(next > inspection.step ? 1 : -1);
    onChangeInspection({ step: next });
  };
  const [checklist, setChecklist] = React.useState<Record<string, boolean>>({
    "Exterior paint & panels": true,
    "Tires & brake tread": true,
    "Interior cleanliness": true,
    "Warning lights clear": true,
  });
  const [photoSlots, setPhotoSlots] = React.useState<Record<string, boolean>>({
    Front: true,
    Rear: true,
    "Driver Side": false,
    Interior: false,
  });

  const steps: Array<{ num: 1 | 2 | 3 | 4; label: string }> = [
    { num: 1, label: "Pickup" },
    { num: 2, label: "Condition" },
    { num: 3, label: "Photos" },
    { num: 4, label: "Complete" },
  ];

  const conditionOptions: Array<{
    id: InspectionState["condition"];
    icon: React.ComponentType<{ className?: string }>;
    color: string;
  }> = [
    { id: "Good", icon: Check, color: "emerald" },
    { id: "Minor Issue", icon: AlertTriangle, color: "amber" },
    { id: "Damage", icon: ShieldAlert, color: "rose" },
  ];

  const handleNext = () => {
    if (inspection.step < 4) {
      goToStep((inspection.step + 1) as 1 | 2 | 3 | 4);
    } else {
      onComplete();
    }
  };

  return (
    <div className="flex h-full w-full flex-col bg-white">
      <header className="relative flex shrink-0 items-center justify-center border-b border-slate-100 px-4 pt-3 pb-3">
        <button
          type="button"
          onClick={() => {
            if (inspection.step > 1) {
              goToStep((inspection.step - 1) as 1 | 2 | 3 | 4);
            } else {
              onBack();
            }
          }}
          aria-label="Back"
          className="absolute left-4 flex size-9 items-center justify-center rounded-full text-[#0A1633] hover:bg-slate-100"
        >
          <ArrowLeft className="size-5" />
        </button>
        <h1 className="text-[17px] font-extrabold tracking-tight text-[#0A1633]">
          Vehicle Inspection
        </h1>
      </header>

      {/* 4-Step Stepper */}
      <div className="shrink-0 px-4 pt-3 pb-2">
        <div className="relative flex items-center justify-between">
          <div className="absolute top-3.5 right-6 left-6 h-[2px] bg-slate-200" />
          {steps.map((s) => {
            const active = inspection.step === s.num;
            const done = inspection.step > s.num;
            return (
              <button
                key={s.num}
                type="button"
                onClick={() => goToStep(s.num)}
                className="relative z-10 flex flex-col items-center gap-1"
              >
                <span
                  className={cn(
                    "flex size-7 items-center justify-center rounded-full text-[12px] font-bold transition tabular-nums",
                    active || done
                      ? "bg-[#0E51D9] text-white"
                      : "bg-slate-200 text-slate-600"
                  )}
                >
                  {done ? <Check className="size-3.5" /> : s.num}
                </span>
                <span
                  className={cn(
                    "text-[10px]",
                    active ? "font-bold text-[#0E51D9]" : "font-medium text-slate-400"
                  )}
                >
                  {s.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="no-scrollbar flex-1 overflow-y-auto px-4 pt-2 pb-4">
        {/* Vehicle summary card */}
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-[#F8FAFF] p-2.5">
          <div className="h-14 w-24 shrink-0 overflow-hidden rounded-xl bg-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={vehicle.imageUrl}
              alt={vehicle.name}
              className="h-full w-full object-cover"
            />
          </div>
          <div className="min-w-0">
            <div className="truncate text-[14px] font-extrabold text-[#0A1633]">
              {vehicle.name}
            </div>
            <div className="tabular-nums text-[12px] font-medium text-slate-500">
              Booking #{inspection.bookingId}
            </div>
          </div>
        </div>

        <AnimatePresence mode="wait" initial={false} custom={stepDir}>
          {inspection.step === 1 && (
            <motion.div
              key="inspection-step-1"
              custom={stepDir}
              variants={YP_STEP_VARIANTS}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.2, ease: YP_EASE }}
              className="mt-4 space-y-4"
            >
              {/* Mileage */}
              <div>
                <label className="text-[12px] font-bold text-[#0A1633]">
                  Current Mileage <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={inspection.mileage}
                  onChange={(e) => onChangeInspection({ mileage: e.target.value })}
                  className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-[14px] font-semibold text-[#0A1633] tabular-nums outline-none focus:border-[#0E51D9] focus:ring-2 focus:ring-[#0E51D9]/15"
                />
              </div>

              {/* Fuel Level green bar slider */}
              <div>
                <div className="flex items-center justify-between">
                  <label className="text-[12px] font-bold text-[#0A1633]">
                    Fuel Level <span className="text-rose-500">*</span>
                  </label>
                  <span className="tabular-nums text-[13px] font-extrabold text-emerald-700">
                    {inspection.fuelLevel}%
                  </span>
                </div>
                <div className="relative mt-2 h-3 w-full overflow-hidden rounded-full bg-slate-200">
                  <motion.div
                    className="h-full rounded-full bg-emerald-500"
                    initial={false}
                    animate={{ width: `${inspection.fuelLevel}%` }}
                    transition={YP_SPRING}
                  />
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={inspection.fuelLevel}
                    onChange={(e) =>
                      onChangeInspection({ fuelLevel: Number(e.target.value) })
                    }
                    aria-label="Fuel Level"
                    className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                  />
                </div>
              </div>

              {/* Vehicle Condition 3-card selector */}
              <div>
                <div className="text-[12px] font-bold text-[#0A1633]">
                  Vehicle Condition
                </div>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {conditionOptions.map((opt) => {
                    const Icon = opt.icon;
                    const active = inspection.condition === opt.id;
                    return (
                      <motion.button
                        key={opt.id}
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        onClick={() => onChangeInspection({ condition: opt.id })}
                        className={cn(
                          "flex flex-col items-center justify-center rounded-xl border py-3 px-2 text-center transition-colors",
                          active && opt.id === "Good" && "border-emerald-500 bg-emerald-50 text-emerald-700",
                          active && opt.id === "Minor Issue" && "border-amber-500 bg-amber-50 text-amber-700",
                          active && opt.id === "Damage" && "border-rose-500 bg-rose-50 text-rose-700",
                          !active && "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                        )}
                      >
                        <motion.span
                          key={active ? "active" : "inactive"}
                          initial={active ? { scale: 0.72 } : false}
                          animate={{ scale: 1 }}
                          transition={YP_POP_SPRING}
                          className={cn(
                            "flex size-7 items-center justify-center rounded-full",
                            active && opt.id === "Good" && "bg-emerald-500 text-white",
                            active && opt.id === "Minor Issue" && "bg-amber-500 text-white",
                            active && opt.id === "Damage" && "bg-rose-500 text-white",
                            !active && "bg-slate-100 text-slate-500"
                          )}
                        >
                          <Icon className="size-4" />
                        </motion.span>
                        <span className="mt-1.5 text-[11px] font-bold whitespace-nowrap">
                          {opt.id}
                        </span>
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}

          {inspection.step === 2 && (
            <motion.div
              key="inspection-step-2"
              custom={stepDir}
              variants={YP_STEP_VARIANTS}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.2, ease: YP_EASE }}
              className="mt-4 space-y-2.5"
            >
              <h2 className="text-[13px] font-extrabold text-[#0A1633]">
                Condition Checklist
              </h2>
              {Object.entries(checklist).map(([label, checked]) => (
                <motion.button
                  key={label}
                  type="button"
                  whileTap={{ scale: 0.985 }}
                  onClick={() =>
                    setChecklist((prev) => ({ ...prev, [label]: !prev[label] }))
                  }
                  className={cn(
                    "flex w-full items-center justify-between rounded-xl border px-3.5 py-3 text-left text-[13px] font-semibold transition-colors",
                    checked
                      ? "border-emerald-300 bg-emerald-50/60 text-emerald-900"
                      : "border-slate-200 bg-white text-slate-700"
                  )}
                >
                  <span>{label}</span>
                  <span
                    className={cn(
                      "flex size-5 items-center justify-center rounded-md transition-colors",
                      checked ? "bg-emerald-500 text-white" : "border border-slate-300"
                    )}
                  >
                    <AnimatePresence initial={false}>
                      {checked && (
                        <motion.span
                          initial={{ scale: 0.4, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0.4, opacity: 0 }}
                          transition={YP_POP_SPRING}
                          className="flex items-center justify-center"
                        >
                          <Check className="size-3.5" />
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </span>
                </motion.button>
              ))}
              <textarea
                rows={3}
                placeholder="Optional inspection notes..."
                value={inspection.notes}
                onChange={(e) => onChangeInspection({ notes: e.target.value })}
                className="mt-2 w-full rounded-xl border border-slate-200 bg-white p-3 text-[13px] text-[#0A1633] outline-none focus:border-[#0E51D9]"
              />
            </motion.div>
          )}

          {inspection.step === 3 && (
            <motion.div
              key="inspection-step-3"
              custom={stepDir}
              variants={YP_STEP_VARIANTS}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.2, ease: YP_EASE }}
              className="mt-4"
            >
              <h2 className="text-[13px] font-extrabold text-[#0A1633]">
                Walkaround Photos
              </h2>
              <p className="mt-0.5 text-[12px] text-slate-500">
                Tap each angle to mark captured.
              </p>
              <div className="mt-3 grid grid-cols-2 gap-2.5">
                {Object.entries(photoSlots).map(([slot, captured]) => (
                  <motion.button
                    key={slot}
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    onClick={() =>
                      setPhotoSlots((prev) => ({ ...prev, [slot]: !prev[slot] }))
                    }
                    className={cn(
                      "flex h-28 flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed transition-colors",
                      captured
                        ? "border-emerald-400 bg-emerald-50/70 text-emerald-700"
                        : "border-slate-200 bg-slate-50 text-slate-500 hover:border-[#0E51D9]"
                    )}
                  >
                    <AnimatePresence mode="wait" initial={false}>
                      {captured ? (
                        <motion.span
                          key="captured"
                          initial={{ scale: 0.5, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0.5, opacity: 0 }}
                          transition={YP_POP_SPRING}
                        >
                          <Check className="size-6" />
                        </motion.span>
                      ) : (
                        <motion.span
                          key="empty"
                          initial={{ scale: 0.85, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0.85, opacity: 0 }}
                          transition={{ duration: 0.14 }}
                        >
                          <Camera className="size-6" />
                        </motion.span>
                      )}
                    </AnimatePresence>
                    <span className="text-[12px] font-bold">{slot}</span>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}

          {inspection.step === 4 && (
            <motion.div
              key="inspection-step-4"
              custom={stepDir}
              variants={YP_STEP_VARIANTS}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.2, ease: YP_EASE }}
              className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-center"
            >
              <motion.div
                initial={{ scale: 0.55, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={YP_POP_SPRING}
                className="mx-auto flex size-14 items-center justify-center rounded-full bg-emerald-500 text-white"
              >
                <Check className="size-7 stroke-[2.6]" />
              </motion.div>
              <h2 className="mt-3 text-[16px] font-extrabold text-[#0A1633]">
                Ready to Submit
              </h2>
              <div className="mt-3 space-y-1.5 text-[12px] text-slate-700 tabular-nums">
                <div>Mileage: <strong>{inspection.mileage}</strong></div>
                <div>Fuel Level: <strong>{inspection.fuelLevel}%</strong></div>
                <div>Condition: <strong>{inspection.condition}</strong></div>
                <div>
                  Photos Captured:{" "}
                  <strong>{Object.values(photoSlots).filter(Boolean).length} / 4</strong>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="yp-safe-bottom shrink-0 border-t border-slate-100 bg-white px-4 pt-3 pb-3">
        <button type="button" onClick={handleNext} className={PRIMARY_BTN}>
          {inspection.step < 4 ? "Next" : "Complete Inspection"}
        </button>
      </div>
    </div>
  );
}
