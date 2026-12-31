"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowUpDown,
  Bell,
  Calendar,
  CalendarPlus,
  CarFront,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Copy,
  CreditCard,
  Fuel,
  Gauge,
  Heart,
  Home,
  Lock,
  LogOut,
  MapPin,
  MessageCircle,
  Send,
  Settings2,
  ShieldCheck,
  SlidersHorizontal,
  Star,
  User,
  Users,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { SEED_ADD_ONS } from "@/lib/mock-data";
import type { Booking, Vehicle } from "@/lib/types";
import { YpHeaderLockup } from "./Logo";
import {
  YP_EASE,
  YP_PILL_SPRING,
  YP_POP_SPRING,
  YP_SPRING,
  YP_STEP_VARIANTS,
} from "./motion";
import type {
  BookingDraft,
  MobileUserProfile,
  ScreenId,
  SearchState,
  UserRole,
} from "./types";

const PRIMARY_BTN =
  "flex h-12 w-full items-center justify-center rounded-xl bg-[#0E51D9] px-4 text-[15px] font-semibold text-white shadow-[0_6px_18px_rgba(14,81,217,0.28)] transition active:scale-[0.985] hover:bg-[#0B43B8] disabled:cursor-not-allowed disabled:opacity-50";

const OUTLINE_BTN =
  "flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-[14px] font-semibold text-[#0B2253] transition active:scale-[0.985] hover:bg-slate-50";

const MIAMI_LOCATIONS = [
  "Miami, FL",
  "Miami Intl Airport (MIA)",
  "Brickell Ave, Miami",
  "South Beach, Miami",
];

function formatMoney(val: number): string {
  return `$${val.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatShortDate(iso: string): string {
  if (!iso) return "";
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatMonthDay(iso: string): string {
  if (!iso) return "";
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

function formatWeekdayDate(iso: string): string {
  if (!iso) return "";
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function calcDays(pickup: string, ret: string): number {
  const p = new Date(`${pickup}T10:00:00`).getTime();
  const r = new Date(`${ret}T10:00:00`).getTime();
  if (Number.isNaN(p) || Number.isNaN(r) || r <= p) return 7;
  return Math.max(1, Math.round((r - p) / (1000 * 60 * 60 * 24)));
}

function getVehicleRentalSubtotal(vehicle: Vehicle, days: number): number {
  if (days === 7) return vehicle.weeklyPrice;
  const weeks = Math.floor(days / 7);
  const rem = days % 7;
  return Number((weeks * vehicle.weeklyPrice + rem * vehicle.pricePerDay).toFixed(2));
}

function getMpg(vehicle: Vehicle): string {
  if (vehicle.fuel === "Hybrid") return "44 MPG";
  if (vehicle.category === "Truck") return "21 MPG";
  if (vehicle.category === "SUV") return "25 MPG";
  return "26 MPG";
}

function getGalleryImages(vehicle: Vehicle): string[] {
  const pool = [
    vehicle.imageUrl,
    "/images/nissan-altima.jpg",
    "/images/onboarding-white-sedan.jpg",
    "/images/jeep-cherokee.jpg",
    "/images/hyundai-kona.jpg",
  ];
  const unique = Array.from(new Set(pool));
  return unique.slice(0, 4);
}

export function CustomerBottomNav({
  active,
  onNavigate,
}: {
  active: "customer-home" | "customer-bookings" | "customer-chat" | "customer-profile";
  onNavigate: (screen: ScreenId) => void;
}) {
  const items: Array<{
    id: "customer-home" | "customer-bookings" | "customer-chat" | "customer-profile";
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: "customer-home", label: "Home", icon: Home },
    { id: "customer-bookings", label: "Bookings", icon: Calendar },
    { id: "customer-chat", label: "Chat", icon: MessageCircle },
    { id: "customer-profile", label: "Profile", icon: User },
  ];

  return (
    <nav className="yp-safe-bottom flex shrink-0 items-center justify-around border-t border-slate-100 bg-white px-2 pt-2 pb-1.5">
      {items.map((item) => {
        const Icon = item.icon;
        const isActive = active === item.id;
        return (
          <motion.button
            key={item.id}
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={() => onNavigate(item.id)}
            className={cn(
              "relative flex min-h-[44px] min-w-[60px] flex-col items-center justify-center gap-0.5 rounded-xl px-2 transition-colors",
              isActive ? "text-[#0E51D9]" : "text-slate-500 hover:text-slate-800"
            )}
          >
            {isActive && (
              <motion.span
                layoutId="yp-customer-tab"
                transition={YP_PILL_SPRING}
                className="absolute inset-0 rounded-xl bg-[#ECF3FF]"
              />
            )}
            <Icon className={cn("relative z-10 size-5", isActive && "stroke-[2.4]")} />
            <span className={cn("relative z-10 text-[10px]", isActive ? "font-bold" : "font-medium")}>
              {item.label}
            </span>
          </motion.button>
        );
      })}
    </nav>
  );
}

export function CustomerHomeScreen({
  profile,
  search,
  vehicles,
  onChangeSearch,
  onSearchVehicles,
  onSelectVehicle,
  onNavigate,
  onNotify,
}: {
  profile: MobileUserProfile;
  search: SearchState;
  vehicles: Vehicle[];
  onChangeSearch: (patch: Partial<SearchState>) => void;
  onSearchVehicles: () => void;
  onSelectVehicle: (vehicleId: string) => void;
  onNavigate: (screen: ScreenId) => void;
  onNotify: (msg: string) => void;
}) {
  const firstName = (profile.fullName || "Tahajjud").split(" ")[0];
  const [dateSheetOpen, setDateSheetOpen] = React.useState(false);

  const cycleLocation = (field: "pickupLocation" | "returnLocation") => {
    const idx = MIAMI_LOCATIONS.indexOf(search[field]);
    const next = MIAMI_LOCATIONS[(idx + 1) % MIAMI_LOCATIONS.length];
    onChangeSearch({ [field]: next });
  };

  return (
    <div className="flex h-full w-full flex-col bg-white">
      {/* Header */}
      <header className="flex shrink-0 items-center justify-between px-4 pt-3 pb-2">
        <YpHeaderLockup />
        <button
          type="button"
          onClick={() => onNotify("Your Nissan Altima (#YP-4278) is confirmed for Jan 10.")}
          aria-label="Notifications"
          className="relative flex size-10 items-center justify-center rounded-full text-[#0B2253] hover:bg-slate-100"
        >
          <Bell className="size-5" />
        </button>
      </header>

      {/* Body */}
      <div className="no-scrollbar flex-1 overflow-y-auto px-4 pt-1 pb-4">
        <h1 className="text-[22px] font-extrabold tracking-tight text-[#0A1633]">
          Hello, {firstName} <span aria-hidden="true">👋</span>
        </h1>
        <p className="mt-0.5 text-[13px] text-slate-500">Find your perfect ride</p>

        {/* Segmented Control */}
        <div className="mt-4 grid grid-cols-2 rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => onChangeSearch({ mode: "rent", pickupLocation: "Miami, FL" })}
            className={cn(
              "relative h-9 rounded-lg text-[13px] font-semibold transition-colors",
              search.mode === "rent"
                ? "text-white"
                : "text-slate-600 hover:text-[#0A1633]"
            )}
          >
            {search.mode === "rent" && (
              <motion.span
                layoutId="yp-home-mode"
                transition={YP_PILL_SPRING}
                className="absolute inset-0 rounded-lg bg-[#0E51D9] shadow-sm"
              />
            )}
            <span className="relative z-10">Rent a Car</span>
          </button>
          <button
            type="button"
            onClick={() =>
              onChangeSearch({
                mode: "airport",
                pickupLocation: "Miami Intl Airport (MIA)",
              })
            }
            className={cn(
              "relative h-9 rounded-lg text-[13px] font-semibold transition-colors",
              search.mode === "airport"
                ? "text-white"
                : "text-slate-600 hover:text-[#0A1633]"
            )}
          >
            {search.mode === "airport" && (
              <motion.span
                layoutId="yp-home-mode"
                transition={YP_PILL_SPRING}
                className="absolute inset-0 rounded-lg bg-[#0E51D9] shadow-sm"
              />
            )}
            <span className="relative z-10">Airport Pickup</span>
          </button>
        </div>

        {/* Search Card */}
        <div className="mt-3.5 overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_6px_22px_rgba(15,23,42,0.05)]">
          <button
            type="button"
            onClick={() => cycleLocation("pickupLocation")}
            className="flex w-full items-center gap-3 border-b border-slate-100 px-3.5 py-3 text-left hover:bg-slate-50"
          >
            <MapPin className="size-4 shrink-0 text-[#0E51D9]" />
            <div className="min-w-0 flex-1">
              <div className="text-[11px] font-medium text-slate-400">Pickup Location</div>
              <div className="truncate text-[13px] font-bold text-[#0A1633]">
                {search.pickupLocation}
              </div>
            </div>
            <ChevronRight className="size-4 shrink-0 text-slate-400" />
          </button>

          <button
            type="button"
            onClick={() => cycleLocation("returnLocation")}
            className="flex w-full items-center gap-3 border-b border-slate-100 px-3.5 py-3 text-left hover:bg-slate-50"
          >
            <MapPin className="size-4 shrink-0 text-[#0B2253]" />
            <div className="min-w-0 flex-1">
              <div className="text-[11px] font-medium text-slate-400">Return Location</div>
              <div className="truncate text-[13px] font-bold text-[#0A1633]">
                {search.returnLocation}
              </div>
            </div>
            <ChevronRight className="size-4 shrink-0 text-slate-400" />
          </button>

          <div className="grid grid-cols-2 divide-x divide-slate-100">
            <button
              type="button"
              onClick={() => setDateSheetOpen((v) => !v)}
              className="flex items-center gap-2.5 px-3.5 py-3 text-left hover:bg-slate-50"
            >
              <Calendar className="size-4 shrink-0 text-slate-400" />
              <div className="min-w-0">
                <div className="text-[10px] font-medium text-slate-400">Pickup Date</div>
                <div className="tabular-nums text-[12px] font-bold text-[#0A1633]">
                  {formatShortDate(search.pickupDate)}
                </div>
              </div>
            </button>
            <button
              type="button"
              onClick={() => setDateSheetOpen((v) => !v)}
              className="flex items-center gap-2.5 px-3.5 py-3 text-left hover:bg-slate-50"
            >
              <Calendar className="size-4 shrink-0 text-slate-400" />
              <div className="min-w-0">
                <div className="text-[10px] font-medium text-slate-400">Return Date</div>
                <div className="tabular-nums text-[12px] font-bold text-[#0A1633]">
                  {formatShortDate(search.returnDate)}
                </div>
              </div>
            </button>
          </div>

          <AnimatePresence initial={false}>
            {dateSheetOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.22, ease: YP_EASE }}
                className="overflow-hidden border-t border-slate-100 bg-slate-50/70"
              >
                <div className="px-3.5 py-3">
                  <div className="grid grid-cols-2 gap-2.5">
                    <label className="block">
                      <span className="text-[10px] font-semibold text-slate-500">Pickup</span>
                      <input
                        type="date"
                        value={search.pickupDate}
                        onChange={(e) => {
                          const next = e.target.value;
                          onChangeSearch({
                            pickupDate: next,
                            days: calcDays(next, search.returnDate),
                          });
                        }}
                        className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-2 text-[12px] text-[#0A1633] tabular-nums"
                      />
                    </label>
                    <label className="block">
                      <span className="text-[10px] font-semibold text-slate-500">Return</span>
                      <input
                        type="date"
                        value={search.returnDate}
                        onChange={(e) => {
                          const next = e.target.value;
                          onChangeSearch({
                            returnDate: next,
                            days: calcDays(search.pickupDate, next),
                          });
                        }}
                        className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-2 text-[12px] text-[#0A1633] tabular-nums"
                      />
                    </label>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={onSearchVehicles}
          className={cn(PRIMARY_BTN, "mt-3.5")}
        >
          Search Vehicles
        </motion.button>

        {/* Popular Vehicles */}
        <div className="mt-5 flex items-center justify-between">
          <h2 className="text-[15px] font-extrabold text-[#0A1633]">Popular Vehicles</h2>
          <button
            type="button"
            onClick={onSearchVehicles}
            className="text-[12px] font-bold text-[#0E51D9] hover:underline"
          >
            See All
          </button>
        </div>

        <div className="no-scrollbar mt-2.5 flex gap-3 overflow-x-auto pb-1">
          {vehicles.slice(0, 3).map((car) => (
            <motion.button
              key={car.id}
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={() => onSelectVehicle(car.id)}
              className="group w-[184px] shrink-0 overflow-hidden rounded-2xl border border-slate-200/80 bg-white text-left shadow-sm transition hover:border-[#0E51D9]/40"
            >
              <div className="relative h-[92px] w-full overflow-hidden bg-slate-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={car.imageUrl}
                  alt={car.name}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
              </div>
              <div className="p-2.5">
                <div className="truncate text-[13px] font-bold text-[#0A1633]">
                  {car.name}
                </div>
                <div className="mt-0.5 flex items-center justify-between">
                  <span className="tabular-nums text-[12px] font-extrabold text-[#0E51D9]">
                    {formatMoney(car.weeklyPrice)}
                    <span className="font-medium text-slate-400">/wk</span>
                  </span>
                  <span className="flex items-center gap-0.5 text-[11px] font-semibold text-slate-600 tabular-nums">
                    <Star className="size-3 fill-amber-400 text-amber-400" />
                    {car.rating.toFixed(1)}
                  </span>
                </div>
              </div>
            </motion.button>
          ))}
        </div>
      </div>

      <CustomerBottomNav active="customer-home" onNavigate={onNavigate} />
    </div>
  );
}

export function VehicleListScreen({
  vehicles,
  search,
  favoriteIds,
  onToggleFavorite,
  onSelectVehicle,
  onBack,
}: {
  vehicles: Vehicle[];
  search: SearchState;
  favoriteIds: string[];
  onToggleFavorite: (id: string) => void;
  onSelectVehicle: (id: string) => void;
  onBack: () => void;
}) {
  const [category, setCategory] = React.useState<"All" | "SUV" | "Sedan" | "Truck">("All");
  const [sortBy, setSortBy] = React.useState<"featured" | "price_asc" | "rating">("featured");
  const [sheet, setSheet] = React.useState<"filter" | "sort" | null>(null);
  const [onlyAvailable, setOnlyAvailable] = React.useState(false);

  const filtered = React.useMemo(() => {
    let list = [...vehicles];
    if (category !== "All") {
      list = list.filter((v) => v.category === category);
    }
    if (onlyAvailable) {
      list = list.filter((v) => v.status === "Available");
    }
    if (sortBy === "price_asc") {
      list.sort((a, b) => a.weeklyPrice - b.weeklyPrice);
    } else if (sortBy === "rating") {
      list.sort((a, b) => b.rating - a.rating);
    }
    return list;
  }, [vehicles, category, onlyAvailable, sortBy]);

  const categories: Array<"All" | "SUV" | "Sedan" | "Truck"> = [
    "All",
    "SUV",
    "Sedan",
    "Truck",
  ];

  return (
    <div className="relative flex h-full w-full flex-col bg-white">
      {/* Header */}
      <header className="shrink-0 border-b border-slate-100 px-4 pt-3 pb-3">
        <div className="relative flex items-center justify-center">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to search"
            className="absolute left-0 flex size-9 items-center justify-center rounded-full text-slate-700 hover:bg-slate-100"
          >
            <ArrowLeft className="size-5" />
          </button>
          <h1 className="text-[17px] font-extrabold tracking-tight text-[#0A1633]">
            Available Vehicles
          </h1>
        </div>
        <p className="mt-1 text-center text-[11px] font-medium text-slate-500 tabular-nums">
          {search.pickupLocation} · {formatMonthDay(search.pickupDate)} –{" "}
          {formatMonthDay(search.returnDate)} ({search.days} days)
        </p>

        {/* Filter Chips */}
        <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto">
          {categories.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={cn(
                  "relative h-8 shrink-0 rounded-full px-4 text-[12px] font-semibold transition-colors",
                  active
                    ? "text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="yp-list-category"
                    transition={YP_PILL_SPRING}
                    className="absolute inset-0 rounded-full bg-[#0E51D9] shadow-sm"
                  />
                )}
                <span className="relative z-10">{cat}</span>
              </button>
            );
          })}
        </div>
      </header>

      {/* Vehicle Cards */}
      <div className="no-scrollbar flex-1 space-y-3 overflow-y-auto px-4 py-3.5">
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 py-10 text-center">
            <p className="text-[14px] font-semibold text-[#0A1633]">
              No matching vehicles
            </p>
            <button
              type="button"
              onClick={() => {
                setCategory("All");
                setOnlyAvailable(false);
              }}
              className="mt-2 text-[12px] font-bold text-[#0E51D9]"
            >
              Reset filters
            </button>
          </div>
        ) : (
          filtered.map((car, idx) => {
            const liked = favoriteIds.includes(car.id);
            return (
              <motion.div
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.24, delay: Math.min(idx * 0.035, 0.18), ease: YP_EASE }}
                whileTap={{ scale: 0.985 }}
                key={car.id}
                role="button"
                tabIndex={0}
                onClick={() => onSelectVehicle(car.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") onSelectVehicle(car.id);
                }}
                className="flex cursor-pointer items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-2.5 shadow-[0_2px_10px_rgba(15,23,42,0.04)] transition-colors hover:border-[#0E51D9]/40"
              >
                <div className="h-[78px] w-[112px] shrink-0 overflow-hidden rounded-xl bg-slate-50">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={car.imageUrl}
                    alt={car.name}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h2 className="truncate text-[14px] font-extrabold text-[#0A1633]">
                        {car.name}
                      </h2>
                      <p className="text-[11px] text-slate-400">
                        {car.subtitle || "or similar"}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleFavorite(car.id);
                      }}
                      aria-label={liked ? "Remove favorite" : "Save favorite"}
                      className="flex size-8 shrink-0 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100"
                    >
                      <Heart
                        className={cn(
                          "size-4",
                          liked && "fill-rose-500 text-rose-500"
                        )}
                      />
                    </button>
                  </div>
                  <div className="mt-1 flex items-center gap-1 text-[11px] font-semibold text-slate-700 tabular-nums">
                    <Star className="size-3.5 fill-amber-400 text-amber-400" />
                    <span>{car.rating.toFixed(1)}</span>
                    <span className="font-normal text-slate-400">({car.reviews})</span>
                  </div>
                  <div className="mt-1.5 text-[14px] font-extrabold text-[#0A1633] tabular-nums">
                    {formatMoney(car.weeklyPrice)}{" "}
                    <span className="text-[11px] font-medium text-slate-500">/ week</span>
                  </div>
                </div>
              </motion.div>
            );
          })
        )}
      </div>

      {/* Bottom Filter / Sort bar */}
      <div className="yp-safe-bottom grid shrink-0 grid-cols-2 divide-x divide-slate-200 border-t border-slate-200 bg-white">
        <button
          type="button"
          onClick={() => setSheet(sheet === "filter" ? null : "filter")}
          className="flex h-12 items-center justify-center gap-2 text-[13px] font-bold text-[#0A1633] hover:bg-slate-50"
        >
          <SlidersHorizontal className="size-4 text-[#0E51D9]" />
          Filter
        </button>
        <button
          type="button"
          onClick={() => setSheet(sheet === "sort" ? null : "sort")}
          className="flex h-12 items-center justify-center gap-2 text-[13px] font-bold text-[#0A1633] hover:bg-slate-50"
        >
          <ArrowUpDown className="size-4 text-[#0E51D9]" />
          Sort
        </button>
      </div>

      {/* Slide-up filter/sort sheet */}
      <AnimatePresence>
      {sheet && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={() => setSheet(null)}
          className="absolute inset-0 z-20 flex flex-col justify-end bg-slate-950/35"
        >
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={YP_SPRING}
            onClick={(e) => e.stopPropagation()}
            className="rounded-t-3xl bg-white p-5 shadow-2xl"
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-[16px] font-extrabold text-[#0A1633]">
                {sheet === "filter" ? "Filter Vehicles" : "Sort Vehicles"}
              </h3>
              <button
                type="button"
                onClick={() => setSheet(null)}
                className="flex size-8 items-center justify-center rounded-full bg-slate-100 text-slate-600"
              >
                <X className="size-4" />
              </button>
            </div>
            {sheet === "filter" ? (
              <div className="space-y-3">
                <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 p-3.5">
                  <span className="text-[13px] font-semibold text-[#0A1633]">
                    Available right now only
                  </span>
                  <input
                    type="checkbox"
                    checked={onlyAvailable}
                    onChange={(e) => setOnlyAvailable(e.target.checked)}
                    className="size-4 accent-[#0E51D9]"
                  />
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={cn(
                        "h-10 rounded-xl border text-[13px] font-semibold",
                        category === cat
                          ? "border-[#0E51D9] bg-[#EEF4FF] text-[#0E51D9]"
                          : "border-slate-200 text-slate-600"
                      )}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setSheet(null)}
                  className={cn(PRIMARY_BTN, "mt-2 h-11")}
                >
                  Apply Filters
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                {[
                  { id: "featured" as const, label: "Recommended" },
                  { id: "price_asc" as const, label: "Price: Low to High" },
                  { id: "rating" as const, label: "Highest Rated" },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setSortBy(opt.id);
                      setSheet(null);
                    }}
                    className={cn(
                      "flex h-11 w-full items-center justify-between rounded-xl border px-4 text-[13px] font-semibold",
                      sortBy === opt.id
                        ? "border-[#0E51D9] bg-[#EEF4FF] text-[#0E51D9]"
                        : "border-slate-200 text-slate-700"
                    )}
                  >
                    <span>{opt.label}</span>
                    {sortBy === opt.id && <Check className="size-4" />}
                  </button>
                ))}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
      </AnimatePresence>
    </div>
  );
}

export function VehicleDetailsScreen({
  vehicle,
  isFavorite,
  onToggleFavorite,
  onBookNow,
  onBack,
}: {
  vehicle: Vehicle;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onBookNow: () => void;
  onBack: () => void;
}) {
  const gallery = React.useMemo(() => getGalleryImages(vehicle), [vehicle]);
  const [activeIdx, setActiveIdx] = React.useState(0);
  const [termsOpen, setTermsOpen] = React.useState(false);

  React.useEffect(() => {
    setActiveIdx(0);
  }, [vehicle.id]);

  return (
    <div className="flex h-full w-full flex-col bg-white">
      {/* Header */}
      <header className="flex shrink-0 items-center justify-between px-4 pt-3 pb-2">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back"
          className="flex size-10 items-center justify-center rounded-full text-[#0A1633] hover:bg-slate-100"
        >
          <ArrowLeft className="size-5" />
        </button>
        <h1 className="text-[17px] font-extrabold tracking-tight text-[#0A1633]">
          Vehicle Details
        </h1>
        <motion.button
          type="button"
          whileTap={{ scale: 0.8 }}
          onClick={onToggleFavorite}
          aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
          className="flex size-10 items-center justify-center rounded-full hover:bg-slate-100"
        >
          <motion.span
            key={isFavorite ? "fav" : "unfav"}
            initial={{ scale: 0.7 }}
            animate={{ scale: 1 }}
            transition={YP_POP_SPRING}
            className="flex items-center justify-center"
          >
            <Heart
              className={cn(
                "size-5 transition-colors",
                isFavorite ? "fill-rose-500 text-rose-500" : "text-slate-600"
              )}
            />
          </motion.span>
        </motion.button>
      </header>

      <div className="no-scrollbar flex-1 overflow-y-auto px-4 pb-4">
        {/* Hero photo */}
        <div className="relative overflow-hidden rounded-2xl bg-slate-100">
          <AnimatePresence mode="wait" initial={false}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <motion.img
              key={gallery[activeIdx] ?? vehicle.imageUrl}
              src={gallery[activeIdx] ?? vehicle.imageUrl}
              alt={vehicle.name}
              initial={{ opacity: 0.25, scale: 1.02 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0.25 }}
              transition={{ duration: 0.2, ease: YP_EASE }}
              className="h-[195px] w-full object-cover"
            />
          </AnimatePresence>
          <span className="tabular-nums absolute right-2.5 bottom-2.5 rounded-full bg-slate-900/70 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
            {activeIdx + 1} / 12
          </span>
        </div>

        {/* Thumbnails */}
        <div className="mt-2.5 grid grid-cols-4 gap-2">
          {gallery.map((src, idx) => (
            <button
              key={src}
              type="button"
              onClick={() => setActiveIdx(idx)}
              className={cn(
                "overflow-hidden rounded-lg border-2 transition",
                idx === activeIdx
                  ? "border-[#0E51D9]"
                  : "border-transparent opacity-75 hover:opacity-100"
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt={`${vehicle.name} view ${idx + 1}`} className="h-12 w-full object-cover" />
            </button>
          ))}
        </div>

        {/* Title & Rating */}
        <div className="mt-4">
          <h2 className="text-[22px] font-extrabold tracking-tight text-[#0A1633]">
            {vehicle.name}
          </h2>
          <p className="text-[12px] text-slate-400">{vehicle.subtitle || "or similar"}</p>
          <div className="mt-1.5 flex items-center gap-1.5 text-[13px] font-bold text-[#0A1633] tabular-nums">
            <Star className="size-4 fill-amber-400 text-amber-400" />
            <span>{vehicle.rating.toFixed(1)}</span>
            <span className="font-medium text-slate-400">
              ({vehicle.reviews} reviews)
            </span>
          </div>
        </div>

        {/* 4-column Spec Strip */}
        <div className="mt-4 grid grid-cols-4 gap-2">
          {[
            { icon: Users, label: `${vehicle.seats} Seats` },
            { icon: Settings2, label: "Auto" },
            { icon: Fuel, label: vehicle.fuel },
            { icon: Gauge, label: getMpg(vehicle) },
          ].map((spec) => {
            const Icon = spec.icon;
            return (
              <div
                key={spec.label}
                className="flex flex-col items-center justify-center rounded-xl border border-slate-100 bg-slate-50/80 py-2.5 px-1 text-center"
              >
                <Icon className="size-4 text-[#0B2253]" />
                <span className="mt-1.5 text-[11px] font-semibold text-slate-700 whitespace-nowrap">
                  {spec.label}
                </span>
              </div>
            );
          })}
        </div>

        {/* Price */}
        <div className="mt-4 border-t border-slate-100 pt-4">
          <div className="text-[12px] font-semibold text-slate-500">Rental Price</div>
          <div className="mt-0.5 flex items-baseline gap-1 tabular-nums">
            <span className="text-[22px] font-extrabold text-[#0A1633]">
              {formatMoney(vehicle.weeklyPrice)}
            </span>
            <span className="text-[13px] font-medium text-slate-500">/ week</span>
          </div>
          <p className="text-[11px] font-medium text-slate-400">7-day minimum</p>
        </div>

        {/* Expandable Rental Terms */}
        <div className="mt-3 border-t border-slate-100 pt-3">
          <button
            type="button"
            onClick={() => setTermsOpen((v) => !v)}
            className="flex w-full items-center justify-between py-1 text-left text-[13px] font-bold text-[#0A1633]"
          >
            <span>Rental Terms</span>
            {termsOpen ? (
              <ChevronUp className="size-4 text-slate-500" />
            ) : (
              <ChevronDown className="size-4 text-slate-500" />
            )}
          </button>
          <AnimatePresence initial={false}>
            {termsOpen && (
              <motion.ul
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.22, ease: YP_EASE }}
                className="mt-2 space-y-1.5 overflow-hidden rounded-xl bg-slate-50 px-3 text-[12px] leading-relaxed text-slate-600"
              >
                <li className="pt-3">• Valid driver&apos;s license &amp; major credit card at pickup</li>
                <li>• 1,050 miles/week included; fuel returned at same level</li>
                <li className="pb-3">• Free cancellation up to 24 hours before scheduled pickup</li>
              </motion.ul>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Sticky Footer CTA */}
      <div className="yp-safe-bottom shrink-0 border-t border-slate-100 bg-white px-4 pt-3 pb-3">
        <button type="button" onClick={onBookNow} className={PRIMARY_BTN}>
          Book Now
        </button>
      </div>
    </div>
  );
}

export function BookingDetailsScreen({
  vehicle,
  search,
  draft,
  taxRatePercent,
  onChangeDraft,
  onContinueToPayment,
  onBack,
}: {
  vehicle: Vehicle;
  search: SearchState;
  draft: BookingDraft;
  taxRatePercent: number;
  onChangeDraft: (patch: Partial<BookingDraft>) => void;
  onContinueToPayment: () => void;
  onBack: () => void;
}) {
  const [step, setStep] = React.useState<1 | 2>(1);
  const [stepDir, setStepDir] = React.useState<1 | -1>(1);
  const goStep = (next: 1 | 2) => {
    if (next === step) return;
    setStepDir(next > step ? 1 : -1);
    setStep(next);
  };
  const baseAmount = getVehicleRentalSubtotal(vehicle, search.days);
  const addOnsAmount = SEED_ADD_ONS.filter((a) => draft.addOnIds.includes(a.id)).reduce(
    (sum, a) => sum + a.pricePerWeek,
    0
  );
  const taxAmount = Number(((baseAmount + addOnsAmount) * (taxRatePercent / 100)).toFixed(2));
  const totalAmount = Number((baseAmount + addOnsAmount + taxAmount).toFixed(2));

  const toggleAddOn = (id: string) => {
    const exists = draft.addOnIds.includes(id);
    onChangeDraft({
      addOnIds: exists
        ? draft.addOnIds.filter((item) => item !== id)
        : [...draft.addOnIds, id],
    });
  };

  return (
    <div className="flex h-full w-full flex-col bg-white">
      {/* Header */}
      <header className="relative flex shrink-0 items-center justify-center border-b border-slate-100 px-4 pt-3 pb-3">
        <button
          type="button"
          onClick={() => (step === 2 ? goStep(1) : onBack())}
          aria-label="Back"
          className="absolute left-4 flex size-9 items-center justify-center rounded-full text-[#0A1633] hover:bg-slate-100"
        >
          <ArrowLeft className="size-5" />
        </button>
        <h1 className="text-[17px] font-extrabold tracking-tight text-[#0A1633]">
          Book Your Vehicle
        </h1>
      </header>

      {/* 3-Step Stepper */}
      <div className="shrink-0 px-6 pt-3 pb-2">
        <div className="relative flex items-center justify-between">
          <div className="absolute top-3.5 right-6 left-6 h-[2px] bg-slate-200" />
          {[
            { num: 1, label: "Details" },
            { num: 2, label: "Add-ons" },
            { num: 3, label: "Payment" },
          ].map((s) => {
            const active = step === s.num;
            const done = step > s.num;
            return (
              <button
                key={s.num}
                type="button"
                onClick={() => {
                  if (s.num === 1) goStep(1);
                  if (s.num === 2) goStep(2);
                  if (s.num === 3) onContinueToPayment();
                }}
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
                    "text-[11px]",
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

      {/* Content */}
      <div className="no-scrollbar flex-1 overflow-y-auto px-4 pt-2 pb-4">
        <AnimatePresence mode="wait" initial={false} custom={stepDir}>
          {step === 1 ? (
            <motion.div
              key="booking-step-1"
              custom={stepDir}
              variants={YP_STEP_VARIANTS}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.2, ease: YP_EASE }}
            >
              <h2 className="text-[14px] font-extrabold text-[#0A1633]">Booking Details</h2>

              {/* Vehicle Card */}
              <div className="mt-2.5 flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-2.5 shadow-sm">
                <div className="h-14 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-50">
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
                  <div className="text-[12px] text-slate-500">
                    {vehicle.category} · {vehicle.seats} Seats · Auto
                  </div>
                </div>
              </div>

              {/* Pickup / Return block */}
              <div className="mt-3 space-y-3 rounded-2xl border border-slate-200/80 bg-slate-50/60 p-3.5">
                <div className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-[#0E51D9]" />
                  <div>
                    <div className="text-[11px] font-semibold text-slate-400">Pickup</div>
                    <div className="text-[13px] font-bold text-[#0A1633]">
                      {search.pickupLocation}
                    </div>
                    <div className="tabular-nums text-[11px] text-slate-500">
                      {formatWeekdayDate(search.pickupDate)} · 10:00 AM
                    </div>
                  </div>
                </div>
                <div className="h-px bg-slate-200/80" />
                <div className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-[#0B2253]" />
                  <div>
                    <div className="text-[11px] font-semibold text-slate-400">Return</div>
                    <div className="text-[13px] font-bold text-[#0A1633]">
                      {search.returnLocation}
                    </div>
                    <div className="tabular-nums text-[11px] text-slate-500">
                      {formatWeekdayDate(search.returnDate)} · 10:00 AM
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="booking-step-2"
              custom={stepDir}
              variants={YP_STEP_VARIANTS}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.2, ease: YP_EASE }}
            >
              <h2 className="text-[14px] font-extrabold text-[#0A1633]">
                Optional Add-ons
              </h2>
              <p className="mt-0.5 text-[12px] text-slate-500">
                Customize your trip with protection and extras.
              </p>
              <div className="mt-3 space-y-2.5">
                {SEED_ADD_ONS.map((addon) => {
                  const checked = draft.addOnIds.includes(addon.id);
                  return (
                    <motion.button
                      key={addon.id}
                      type="button"
                      whileTap={{ scale: 0.985 }}
                      onClick={() => toggleAddOn(addon.id)}
                      className={cn(
                        "flex w-full items-start gap-3 rounded-2xl border p-3.5 text-left transition-colors",
                        checked
                          ? "border-[#0E51D9] bg-[#F4F8FF]"
                          : "border-slate-200 bg-white hover:bg-slate-50"
                      )}
                    >
                      <span
                        className={cn(
                          "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-md border transition-colors",
                          checked
                            ? "border-[#0E51D9] bg-[#0E51D9] text-white"
                            : "border-slate-300 bg-white"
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
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[13px] font-bold text-[#0A1633]">
                            {addon.name}
                          </span>
                          <span className="tabular-nums text-[13px] font-extrabold text-[#0E51D9]">
                            +{formatMoney(addon.pricePerWeek)}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">
                          {addon.description}
                        </p>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Rental Summary */}
        <div className="mt-4 border-t border-slate-100 pt-3.5">
          <h3 className="text-[14px] font-extrabold text-[#0A1633]">Rental Summary</h3>
          <div className="mt-2.5 space-y-1.5 text-[13px]">
            <div className="flex items-center justify-between">
              <span className="text-slate-600 tabular-nums">
                Rental ({search.days} days)
              </span>
              <span className="font-semibold text-[#0A1633] tabular-nums">
                {formatMoney(baseAmount)}
              </span>
            </div>
            {addOnsAmount > 0 && (
              <div className="flex items-center justify-between">
                <span className="text-slate-600">Add-ons ({draft.addOnIds.length})</span>
                <span className="font-semibold text-[#0A1633] tabular-nums">
                  {formatMoney(addOnsAmount)}
                </span>
              </div>
            )}
            <div className="flex items-center justify-between">
              <span className="text-slate-600">Taxes &amp; Fees</span>
              <span className="font-semibold text-[#0A1633] tabular-nums">
                {formatMoney(taxAmount)}
              </span>
            </div>
            <div className="my-2 h-px bg-slate-200" />
            <div className="flex items-center justify-between text-[15px] font-extrabold text-[#0A1633]">
              <span>Total</span>
              <span className="tabular-nums">{formatMoney(totalAmount)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Footer CTA */}
      <div className="yp-safe-bottom shrink-0 border-t border-slate-100 bg-white px-4 pt-3 pb-3">
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={() => {
              if (step === 1) {
                onContinueToPayment();
              } else {
                onContinueToPayment();
              }
            }}
            className={PRIMARY_BTN}
          >
            Continue
          </button>
          {step === 1 && (
            <button
              type="button"
              onClick={() => setStep(2)}
              className="text-center text-[12px] font-semibold text-[#0E51D9] hover:underline"
            >
              Add insurance or extras
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function PaymentScreen({
  totalAmount,
  draft,
  onChangeDraft,
  onPayNow,
  onBack,
}: {
  totalAmount: number;
  draft: BookingDraft;
  onChangeDraft: (patch: Partial<BookingDraft>) => void;
  onPayNow: () => void;
  onBack: () => void;
}) {
  const methods: Array<{
    id: BookingDraft["paymentMethod"];
    label: string;
    badge: React.ReactNode;
  }> = [
    {
      id: "card",
      label: "Credit / Debit Card",
      badge: (
        <span className="flex size-8 items-center justify-center rounded-lg bg-[#0E51D9] text-white">
          <CreditCard className="size-4" />
        </span>
      ),
    },
    {
      id: "paypal",
      label: "PayPal",
      badge: (
        <span className="flex h-7 w-11 items-center justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/brands/paypal.svg"
            alt="PayPal"
            className="h-5 w-auto object-contain"
            draggable={false}
          />
        </span>
      ),
    },
    {
      id: "apple_pay",
      label: "Apple Pay",
      badge: (
        <span className="flex h-7 w-12 items-center justify-center gap-0.5 rounded-md bg-black px-1.5 text-[10px] font-semibold tracking-tight text-white">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/brands/apple-white.svg"
            alt=""
            className="size-3 object-contain"
            draggable={false}
          />
          Pay
        </span>
      ),
    },
    {
      id: "google_pay",
      label: "Google Pay",
      badge: (
        <span className="flex h-7 w-12 items-center justify-center gap-0.5 rounded-md border border-slate-200 bg-white px-1 text-[10px] font-semibold text-slate-700">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/brands/google.svg"
            alt=""
            className="size-3 object-contain"
            draggable={false}
          />
          Pay
        </span>
      ),
    },
  ];

  return (
    <div className="flex h-full w-full flex-col bg-white">
      <header className="relative flex shrink-0 items-center justify-center border-b border-slate-100 px-4 pt-3 pb-3">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back"
          className="absolute left-4 flex size-9 items-center justify-center rounded-full text-[#0A1633] hover:bg-slate-100"
        >
          <ArrowLeft className="size-5" />
        </button>
        <h1 className="text-[17px] font-extrabold tracking-tight text-[#0A1633]">
          Payment
        </h1>
      </header>

      <div className="no-scrollbar flex-1 overflow-y-auto px-4 pt-5 pb-4">
        <div className="text-[13px] font-medium text-slate-500">Total Amount</div>
        <div className="mt-0.5 text-[32px] font-extrabold tracking-tight text-[#0A1633] tabular-nums">
          {formatMoney(totalAmount)}
        </div>

        <div className="mt-5 space-y-2.5">
          {methods.map((m) => {
            const active = draft.paymentMethod === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => onChangeDraft({ paymentMethod: m.id })}
                className={cn(
                  "flex h-14 w-full items-center gap-3 rounded-2xl border px-3.5 text-left transition",
                  active
                    ? "border-[#0E51D9] bg-[#F4F8FF] ring-1 ring-[#0E51D9]"
                    : "border-slate-200 bg-white hover:bg-slate-50"
                )}
              >
                {m.badge}
                <span className="flex-1 text-[14px] font-bold text-[#0A1633]">
                  {m.label}
                </span>
                <span
                  className={cn(
                    "flex size-5 items-center justify-center rounded-full border-2 transition-colors",
                    active ? "border-[#0E51D9]" : "border-slate-300"
                  )}
                >
                  <AnimatePresence>
                    {active && (
                      <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        exit={{ scale: 0 }}
                        transition={YP_POP_SPRING}
                        className="size-2.5 rounded-full bg-[#0E51D9]"
                      />
                    )}
                  </AnimatePresence>
                </span>
              </button>
            );
          })}
        </div>

        <label className="mt-5 flex cursor-pointer items-center gap-2.5 text-[12px] text-slate-600">
          <input
            type="checkbox"
            checked={draft.agreedToTerms}
            onChange={(e) => onChangeDraft({ agreedToTerms: e.target.checked })}
            className="size-4 rounded accent-[#0E51D9]"
          />
          <span>
            I agree to the{" "}
            <span className="font-semibold text-[#0E51D9]">
              Rental Terms &amp; Conditions
            </span>
          </span>
        </label>
      </div>

      <div className="yp-safe-bottom shrink-0 border-t border-slate-100 bg-white px-4 pt-3 pb-3">
        <button
          type="button"
          disabled={!draft.agreedToTerms}
          onClick={onPayNow}
          className={PRIMARY_BTN}
        >
          Pay Now
        </button>
        <div className="mt-2.5 flex items-center justify-center gap-1.5 text-[11px] font-medium text-slate-500">
          <Lock className="size-3.5 text-slate-400" />
          Secure &amp; Encrypted Payment
        </div>
      </div>
    </div>
  );
}

export function ConfirmationScreen({
  bookingId,
  vehicle,
  search,
  onViewBooking,
  onNotify,
}: {
  bookingId: string;
  vehicle: Vehicle;
  search: SearchState;
  onViewBooking: () => void;
  onNotify: (msg: string) => void;
}) {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = () => {
    try {
      navigator.clipboard?.writeText(`#${bookingId}`);
    } catch {
      // Clipboard optional in preview iframe
    }
    setCopied(true);
    onNotify(`Booking ID #${bookingId} copied`);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleAddToCalendar = () => {
    const start = search.pickupDate.replace(/-/g, "");
    const end = search.returnDate.replace(/-/g, "");
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "BEGIN:VEVENT",
      `SUMMARY:YP Auto Rental — ${vehicle.name} (#${bookingId})`,
      `DTSTART:${start}T100000`,
      `DTEND:${end}T100000`,
      `LOCATION:${search.pickupLocation}`,
      "DESCRIPTION:Confirmed reservation with YP Auto Rental.",
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `YP-Auto-Rental-${bookingId}.ics`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify("Calendar invite downloaded");
  };

  return (
    <div className="flex h-full w-full flex-col justify-between bg-white px-5 pt-10 pb-6">
      <div className="flex flex-col items-center text-center">
        {/* Green check with subtle confetti dots */}
        <div className="relative flex size-24 items-center justify-center">
          <motion.span initial={{ scale: 0, x: 8, y: 12 }} animate={{ scale: 1, x: 0, y: 0 }} transition={{ ...YP_POP_SPRING, delay: 0.14 }} className="absolute -top-1 left-4 size-2 rounded-full bg-[#0E51D9]" />
          <motion.span initial={{ scale: 0, x: -10, y: 8 }} animate={{ scale: 1, x: 0, y: 0 }} transition={{ ...YP_POP_SPRING, delay: 0.18 }} className="absolute top-3 -right-1 size-2 rounded-full bg-[#F5A623]" />
          <motion.span initial={{ scale: 0, x: 12, y: -8 }} animate={{ scale: 1, x: 0, y: 0 }} transition={{ ...YP_POP_SPRING, delay: 0.2 }} className="absolute bottom-2 left-0 size-2 rounded-full bg-emerald-400" />
          <motion.span initial={{ scale: 0, x: -8, y: -10 }} animate={{ scale: 1, x: 0, y: 0 }} transition={{ ...YP_POP_SPRING, delay: 0.22 }} className="absolute -bottom-1 right-6 size-1.5 rounded-full bg-rose-400" />
          <motion.span initial={{ scale: 0, x: -8, y: 10 }} animate={{ scale: 1, x: 0, y: 0 }} transition={{ ...YP_POP_SPRING, delay: 0.16 }} className="absolute top-0 right-5 size-1.5 rounded-full bg-sky-400" />
          <motion.span initial={{ scale: 0, x: 12, y: 4 }} animate={{ scale: 1, x: 0, y: 0 }} transition={{ ...YP_POP_SPRING, delay: 0.24 }} className="absolute bottom-7 -left-2 size-1.5 rounded-full bg-amber-400" />
          <motion.div
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={YP_POP_SPRING}
            className="flex size-20 items-center justify-center rounded-full bg-emerald-500 text-white shadow-[0_10px_28px_rgba(16,185,129,0.38)]"
          >
            <Check className="size-10 stroke-[3]" />
          </motion.div>
        </div>

        <h1 className="mt-5 text-[24px] font-extrabold tracking-tight text-[#0A1633]">
          Booking Confirmed!
        </h1>
        <p className="mt-1.5 max-w-[250px] text-[13px] leading-relaxed text-slate-500">
          Your vehicle has been successfully reserved.
        </p>

        {/* Booking summary card */}
        <div className="mt-6 w-full rounded-2xl border border-slate-200/80 bg-[#F8FAFF] p-4 text-left">
          <div className="flex items-center justify-between border-b border-slate-200/70 pb-3">
            <div>
              <div className="text-[11px] font-medium text-slate-400">Booking ID</div>
              <div className="tabular-nums text-[16px] font-extrabold text-[#0A1633]">
                #{bookingId}
              </div>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              aria-label="Copy Booking ID"
              className="flex size-9 items-center justify-center rounded-lg bg-white text-[#0E51D9] shadow-xs ring-1 ring-slate-200 hover:bg-slate-50"
            >
              {copied ? <Check className="size-4 text-emerald-600" /> : <Copy className="size-4" />}
            </button>
          </div>
          <div className="mt-3 space-y-2.5 text-[13px]">
            <div className="flex items-center gap-2.5 font-bold text-[#0A1633]">
              <CarFront className="size-4 text-[#0E51D9]" />
              {vehicle.name}
            </div>
            <div className="flex items-center gap-2.5 text-slate-600 tabular-nums">
              <Calendar className="size-4 text-slate-400" />
              {formatShortDate(search.pickupDate)} – {formatShortDate(search.returnDate)}
            </div>
            <div className="flex items-center gap-2.5 text-slate-600">
              <MapPin className="size-4 text-slate-400" />
              {search.pickupLocation}
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-2.5">
        <button type="button" onClick={onViewBooking} className={PRIMARY_BTN}>
          View Booking
        </button>
        <button type="button" onClick={handleAddToCalendar} className={OUTLINE_BTN}>
          <CalendarPlus className="size-4 text-[#0E51D9]" />
          Add to Calendar
        </button>
      </div>
    </div>
  );
}

export function CustomerBookingsScreen({
  bookings,
  onNavigate,
}: {
  bookings: Booking[];
  onNavigate: (screen: ScreenId) => void;
}) {
  const statusStyles: Record<string, string> = {
    Confirmed: "bg-[#EEF4FF] text-[#0E51D9]",
    Active: "bg-emerald-50 text-emerald-700",
    Pending: "bg-amber-50 text-amber-700",
    Completed: "bg-slate-100 text-slate-600",
    Cancelled: "bg-rose-50 text-rose-600",
  };

  return (
    <div className="flex h-full w-full flex-col bg-white">
      <header className="flex shrink-0 items-center justify-between border-b border-slate-100 px-4 pt-4 pb-3">
        <h1 className="text-[19px] font-extrabold tracking-tight text-[#0A1633]">
          My Bookings
        </h1>
        <button
          type="button"
          onClick={() => onNavigate("customer-home")}
          className="text-[12px] font-bold text-[#0E51D9]"
        >
          + Book New
        </button>
      </header>

      <div className="no-scrollbar flex-1 space-y-3 overflow-y-auto px-4 py-3.5">
        {bookings.map((b, idx) => (
          <motion.div
            key={b.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.24,
              delay: Math.min(idx * 0.04, 0.2),
              ease: YP_EASE,
            }}
            className="rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="tabular-nums text-[12px] font-bold text-slate-400">
                #{b.id}
              </span>
              <span
                className={cn(
                  "rounded-md px-2 py-0.5 text-[11px] font-bold",
                  statusStyles[b.status] ?? "bg-slate-100 text-slate-600"
                )}
              >
                {b.status}
              </span>
            </div>
            <div className="mt-1.5 text-[15px] font-extrabold text-[#0A1633]">
              {b.vehicleName}
            </div>
            <div className="mt-1 flex items-center gap-1.5 text-[12px] text-slate-500 tabular-nums">
              <Calendar className="size-3.5 text-slate-400" />
              {formatShortDate(b.pickupDate)} – {formatShortDate(b.returnDate)}
            </div>
            <div className="mt-2.5 flex items-center justify-between border-t border-slate-100 pt-2.5">
              <span className="flex items-center gap-1 text-[12px] text-slate-500">
                <MapPin className="size-3.5 text-slate-400" />
                {b.pickupLocation}
              </span>
              <span className="tabular-nums text-[14px] font-extrabold text-[#0A1633]">
                {formatMoney(b.totalAmount)}
              </span>
            </div>
          </motion.div>
        ))}
      </div>

      <CustomerBottomNav active="customer-bookings" onNavigate={onNavigate} />
    </div>
  );
}

export function CustomerChatScreen({
  onNavigate,
}: {
  onNavigate: (screen: ScreenId) => void;
}) {
  const [input, setInput] = React.useState("");
  const [messages, setMessages] = React.useState<
    Array<{ id: number; sender: "agent" | "user"; text: string; time: string }>
  >([
    {
      id: 1,
      sender: "agent",
      text: "Hi Tahajjud! Welcome to YP Auto Rental support. How can we help with your upcoming Nissan Altima pickup?",
      time: "9:38 AM",
    },
    {
      id: 2,
      sender: "user",
      text: "Can I pick up directly at MIA Terminal Garage?",
      time: "9:39 AM",
    },
    {
      id: 3,
      sender: "agent",
      text: "Yes! Our shuttle meets you at Arrival Door 4, and your contract will be ready for express check-in.",
      time: "9:40 AM",
    },
  ]);

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    const text = input.trim();
    if (!text) return;
    const now = new Date().toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    });
    setMessages((prev) => [
      ...prev,
      { id: Date.now(), sender: "user", text, time: now },
    ]);
    setInput("");
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: "agent",
          text: "Got it — our Miami dispatch desk has noted your request on booking #YP-4278.",
          time: now,
        },
      ]);
    }, 650);
  };

  return (
    <div className="flex h-full w-full flex-col bg-white">
      <header className="flex shrink-0 items-center gap-3 border-b border-slate-100 px-4 pt-3.5 pb-3">
        <div className="flex size-10 items-center justify-center rounded-full bg-[#0E51D9] text-[13px] font-bold text-white">
          YP
        </div>
        <div>
          <h1 className="text-[15px] font-extrabold text-[#0A1633]">YP Support Desk</h1>
          <p className="text-[11px] font-medium text-emerald-600">
            Online · Avg reply 2 min
          </p>
        </div>
      </header>

      <div className="no-scrollbar flex-1 space-y-3 overflow-y-auto bg-slate-50/60 px-4 py-4">
        {messages.map((m) => (
          <motion.div
            key={m.id}
            initial={{ opacity: 0, y: 10, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={YP_SPRING}
            className={cn(
              "flex flex-col",
              m.sender === "user" ? "items-end" : "items-start"
            )}
          >
            <div
              className={cn(
                "max-w-[82%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed",
                m.sender === "user"
                  ? "rounded-br-sm bg-[#0E51D9] text-white"
                  : "rounded-bl-sm border border-slate-200/80 bg-white text-[#0A1633]"
              )}
            >
              {m.text}
            </div>
            <span className="mt-1 text-[10px] text-slate-400 tabular-nums">{m.time}</span>
          </motion.div>
        ))}
      </div>

      <form
        onSubmit={sendMessage}
        className="flex shrink-0 items-center gap-2 border-t border-slate-100 bg-white px-3 py-2.5"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Write a message..."
          className="h-10 flex-1 rounded-full border border-slate-200 bg-slate-50 px-4 text-[13px] text-[#0A1633] outline-none focus:border-[#0E51D9] focus:bg-white"
        />
        <motion.button
          type="submit"
          whileTap={{ scale: 0.92 }}
          aria-label="Send message"
          className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#0E51D9] text-white hover:bg-[#0B43B8]"
        >
          <Send className="size-4" />
        </motion.button>
      </form>

      <CustomerBottomNav active="customer-chat" onNavigate={onNavigate} />
    </div>
  );
}

export function CustomerProfileScreen({
  profile,
  onSwitchRole,
  onSignOut,
  onNavigate,
}: {
  profile: MobileUserProfile;
  onSwitchRole: (role: UserRole) => void;
  onSignOut: () => void;
  onNavigate: (screen: ScreenId) => void;
}) {
  const initials = (profile.fullName || "TR")
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="flex h-full w-full flex-col bg-white">
      <header className="shrink-0 border-b border-slate-100 px-4 pt-4 pb-3">
        <h1 className="text-[19px] font-extrabold tracking-tight text-[#0A1633]">
          Profile
        </h1>
      </header>

      <div className="no-scrollbar flex-1 overflow-y-auto px-4 py-4">
        <div className="flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-[#F8FAFF] p-4">
          <div className="flex size-14 shrink-0 items-center justify-center rounded-full bg-[#0E51D9] text-[18px] font-extrabold text-white">
            {initials}
          </div>
          <div className="min-w-0">
            <div className="truncate text-[16px] font-extrabold text-[#0A1633]">
              {profile.fullName || "Tahajjud Rahman"}
            </div>
            <div className="truncate text-[12px] text-slate-500">
              {profile.email || "tahajjud@email.com"}
            </div>
            <div className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600">
              <ShieldCheck className="size-3.5" />
              Verified Driver
            </div>
          </div>
        </div>

        <div className="mt-4 divide-y divide-slate-100 rounded-2xl border border-slate-200/80 bg-white">
          <button
            type="button"
            onClick={() => onNavigate("profile-setup")}
            className="flex w-full items-center justify-between px-4 py-3.5 text-left text-[13px] font-semibold text-[#0A1633] hover:bg-slate-50"
          >
            <span>Driver&apos;s License &amp; Documents</span>
            <ChevronRight className="size-4 text-slate-400" />
          </button>
          <button
            type="button"
            onClick={() => onSwitchRole("staff")}
            className="flex w-full items-center justify-between px-4 py-3.5 text-left text-[13px] font-semibold text-[#0A1633] hover:bg-slate-50"
          >
            <span>Switch to Staff Mode</span>
            <ChevronRight className="size-4 text-slate-400" />
          </button>
          <button
            type="button"
            onClick={() => onSwitchRole("admin")}
            className="flex w-full items-center justify-between px-4 py-3.5 text-left text-[13px] font-semibold text-[#0A1633] hover:bg-slate-50"
          >
            <span>Switch to Admin Mode</span>
            <ChevronRight className="size-4 text-slate-400" />
          </button>
        </div>

        <button
          type="button"
          onClick={onSignOut}
          className={cn(OUTLINE_BTN, "mt-5 text-rose-600 hover:bg-rose-50")}
        >
          <LogOut className="size-4" />
          Sign Out
        </button>
      </div>

      <CustomerBottomNav active="customer-profile" onNavigate={onNavigate} />
    </div>
  );
}
