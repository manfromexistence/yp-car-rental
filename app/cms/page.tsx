"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Car,
  Check,
  ExternalLink,
  Eye,
  EyeOff,
  Globe,
  RotateCcw,
  Save,
  Sparkles,
} from "lucide-react";

import { useCmsStore } from "@/store/cms-store";
import { useAppStore } from "@/store/useAppStore";
import type { VehicleStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "yp-cms-content-v1";

export default function CmsEditorPage() {
  const site = useCmsStore((s) => s.data.site);
  const vehicles = useCmsStore((s) => s.data.fleet.vehicles);
  const updateSiteContent = useCmsStore((s) => s.updateSiteContent);
  const toggleVehicleVisibility = useCmsStore((s) => s.toggleVehicleVisibility);
  const updateVehiclePrice = useCmsStore((s) => s.updateVehiclePrice);
  const updateVehicleStatus = useCmsStore((s) => s.updateVehicleStatus);
  const resetDefaults = useCmsStore((s) => s.resetDefaults);
  const updateAppVehicleStatus = useAppStore((s) => s.updateVehicleStatus);

  const [activeTab, setActiveTab] = React.useState<"content" | "fleet">("content");
  const [savedNotice, setSavedNotice] = React.useState(false);

  React.useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as { site?: Partial<typeof site> };
      if (parsed?.site) {
        updateSiteContent(parsed.site);
      }
    } catch {
      // Ignore malformed stored drafts
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSave = () => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ site }));
    } catch {
      // Ignore storage quota issues
    }
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2400);
  };

  const handleReset = () => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    resetDefaults();
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 1800);
  };

  const visibleCount = vehicles.filter((v) => v.visible !== false).length;

  return (
    <div className="min-h-screen bg-[#F5F7FC] text-[#0A1633]">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              href="/admin"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
            >
              <ArrowLeft className="size-3.5" />
              <span className="hidden sm:inline">Back to Admin</span>
            </Link>
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#1D5BFF]">
                <img
                  src="/images/yp-mark-white.png"
                  alt=""
                  width={243}
                  height={81}
                  className="h-4.5 w-auto object-contain"
                />
              </span>
              <div className="min-w-0 leading-tight">
                <h1 className="truncate text-sm font-bold text-[#0A1633]">
                  Website Editor (CMS)
                </h1>
                <p className="truncate text-[11px] text-slate-500">
                  YP Auto Rental · Copy, banner &amp; fleet showcase
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {savedNotice && (
              <span
                role="status"
                className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700"
              >
                <Check className="size-3.5" />
                Saved
              </span>
            )}
            <button
              type="button"
              onClick={handleReset}
              className="hidden h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 sm:inline-flex"
            >
              <RotateCcw className="size-3.5" />
              Reset
            </button>
            <Link
              href="/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
            >
              <ExternalLink className="size-3.5" />
              <span className="hidden sm:inline">Preview Site</span>
            </Link>
            <button
              type="button"
              onClick={handleSave}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#1D5BFF] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#1749d6]"
            >
              <Save className="size-3.5" />
              Save Changes
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
            <button
              type="button"
              onClick={() => setActiveTab("content")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors",
                activeTab === "content"
                  ? "bg-[#1D5BFF] text-white"
                  : "text-slate-600 hover:bg-slate-50"
              )}
            >
              <Globe className="size-3.5" />
              Site Copy &amp; Banner
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("fleet")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors",
                activeTab === "fleet"
                  ? "bg-[#1D5BFF] text-white"
                  : "text-slate-600 hover:bg-slate-50"
              )}
            >
              <Car className="size-3.5" />
              Fleet Showcase ({visibleCount}/{vehicles.length})
            </button>
          </div>

          <div className="flex items-center gap-4 text-xs text-slate-500">
            <span className="tabular-nums">
              <strong className="font-semibold text-[#0A1633]">{visibleCount}</strong> vehicles visible
            </span>
            <span className="tabular-nums">
              <strong className="font-semibold text-[#0A1633]">{vehicles.length}</strong> total in catalog
            </span>
          </div>
        </div>

        {activeTab === "content" ? (
          <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
            <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
              <div>
                <h2 className="text-base font-bold text-[#0A1633]">Brand &amp; Onboarding Copy</h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Edit the headline, announcement banner, and pickup contact details shown to customers.
                </p>
              </div>

              <div className="grid gap-4">
                <div>
                  <label htmlFor="cms-hero-title" className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Hero Headline
                  </label>
                  <input
                    id="cms-hero-title"
                    type="text"
                    value={site.heroTitle}
                    onChange={(e) => updateSiteContent({ heroTitle: e.target.value })}
                    className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 text-sm text-[#0A1633] outline-none transition-colors focus:border-[#1D5BFF] focus:bg-white"
                  />
                </div>

                <div>
                  <label htmlFor="cms-hero-subtitle" className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Hero Subtitle
                  </label>
                  <textarea
                    id="cms-hero-subtitle"
                    rows={2}
                    value={site.heroSubtitle}
                    onChange={(e) => updateSiteContent({ heroSubtitle: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-sm text-[#0A1633] outline-none transition-colors focus:border-[#1D5BFF] focus:bg-white"
                  />
                </div>

                <div>
                  <label htmlFor="cms-promo-banner" className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Announcement Banner
                  </label>
                  <input
                    id="cms-promo-banner"
                    type="text"
                    value={site.promoBanner}
                    onChange={(e) => updateSiteContent({ promoBanner: e.target.value })}
                    className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 text-sm text-[#0A1633] outline-none transition-colors focus:border-[#1D5BFF] focus:bg-white"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="cms-phone" className="mb-1.5 block text-xs font-semibold text-slate-700">
                      Support Phone
                    </label>
                    <input
                      id="cms-phone"
                      type="text"
                      value={site.supportPhone}
                      onChange={(e) => updateSiteContent({ supportPhone: e.target.value })}
                      className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 text-sm text-[#0A1633] outline-none transition-colors focus:border-[#1D5BFF] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label htmlFor="cms-email" className="mb-1.5 block text-xs font-semibold text-slate-700">
                      Support Email
                    </label>
                    <input
                      id="cms-email"
                      type="email"
                      value={site.supportEmail}
                      onChange={(e) => updateSiteContent({ supportEmail: e.target.value })}
                      className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 text-sm text-[#0A1633] outline-none transition-colors focus:border-[#1D5BFF] focus:bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="cms-pickup" className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Primary Pickup Branch
                  </label>
                  <input
                    id="cms-pickup"
                    type="text"
                    value={site.pickupLocation}
                    onChange={(e) => updateSiteContent({ pickupLocation: e.target.value })}
                    className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 text-sm text-[#0A1633] outline-none transition-colors focus:border-[#1D5BFF] focus:bg-white"
                  />
                </div>

                <div>
                  <label htmlFor="cms-tagline" className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Footer Tagline
                  </label>
                  <input
                    id="cms-tagline"
                    type="text"
                    value={site.footerTagline}
                    onChange={(e) => updateSiteContent({ footerTagline: e.target.value })}
                    className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 text-sm text-[#0A1633] outline-none transition-colors focus:border-[#1D5BFF] focus:bg-white"
                  />
                </div>
              </div>
            </section>

            <aside className="space-y-4">
              <div className="overflow-hidden rounded-3xl border-[6px] border-[#0D1321] bg-white shadow-xl">
                <div className="bg-[#0B1F4B] px-4 py-2 text-center text-[11px] font-medium text-white/95">
                  {site.promoBanner || "YP Auto Rental"}
                </div>
                <div className="p-5 text-center">
                  <img
                    src="/images/yp-logo.png"
                    alt="YP Auto Rental"
                    width={160}
                    height={56}
                    className="mx-auto h-10 w-auto object-contain"
                  />
                  <h3 className="mt-4 text-xl font-extrabold tracking-tight text-[#0A1633]">
                    {site.heroTitle || "Rent a Car"}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-500">
                    {site.heroSubtitle}
                  </p>
                  <div className="mt-4 overflow-hidden rounded-2xl bg-slate-50">
                    <img
                      src="/images/onboarding-white-sedan.jpg"
                      alt="Featured rental sedan"
                      className="h-36 w-full object-cover"
                    />
                  </div>
                  <div className="mt-4 rounded-xl bg-[#1D5BFF] py-2.5 text-xs font-bold text-white">
                    Get Started
                  </div>
                  <div className="mt-3 border-t border-slate-100 pt-3 text-[11px] text-slate-500">
                    <p className="font-semibold text-[#0A1633]">{site.pickupLocation}</p>
                    <p className="mt-0.5">
                      {site.supportPhone} · {site.supportEmail}
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-blue-100 bg-blue-50/70 p-4 text-xs text-slate-700">
                <p className="flex items-center gap-1.5 font-semibold text-[#0B1F4B]">
                  <Sparkles className="size-3.5 text-[#1D5BFF]" />
                  Live preview card
                </p>
                <p className="mt-1 text-slate-600">
                  Changes update immediately as you type. Click Save Changes to persist your draft in this browser.
                </p>
              </div>
            </aside>
          </div>
        ) : (
          <section className="rounded-2xl border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-5 py-4 sm:px-6">
              <h2 className="text-base font-bold text-[#0A1633]">Fleet Showcase &amp; Weekly Pricing</h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Control which vehicles appear on the booking site and adjust weekly rental rates.
              </p>
            </div>
            <div className="divide-y divide-slate-100">
              {vehicles.map((vehicle) => {
                const isVisible = vehicle.visible !== false;
                return (
                  <div
                    key={vehicle.id}
                    className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6"
                  >
                    <div className="flex min-w-0 items-center gap-3.5">
                      <img
                        src={vehicle.image}
                        alt={vehicle.name}
                        className="h-16 w-24 shrink-0 rounded-xl border border-slate-200 bg-slate-50 object-cover"
                      />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="truncate text-sm font-bold text-[#0A1633]">
                            {vehicle.name}
                          </h3>
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                            {vehicle.category}
                          </span>
                          <span className="text-[11px] font-medium text-slate-400 tabular-nums">
                            {vehicle.plate}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
                          {vehicle.year} · {vehicle.seats} seats · {vehicle.fuel} · ${vehicle.pricePerDay.toFixed(2)}/day
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <label className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                        <span className="sr-only">Weekly rate for {vehicle.name}</span>
                        <span>$</span>
                        <input
                          type="number"
                          min={50}
                          step={5}
                          value={vehicle.weeklyPrice}
                          onChange={(e) =>
                            updateVehiclePrice(vehicle.id, Number(e.target.value))
                          }
                          className="h-9 w-24 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-semibold text-[#0A1633] tabular-nums outline-none focus:border-[#1D5BFF] focus:bg-white"
                        />
                        <span className="text-slate-400">/wk</span>
                      </label>

                      <select
                        aria-label={`Availability status for ${vehicle.name}`}
                        value={vehicle.status}
                        onChange={(e) => {
                          const next = e.target.value as VehicleStatus;
                          updateVehicleStatus(vehicle.id, next);
                          updateAppVehicleStatus(vehicle.id, next);
                        }}
                        className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-[#0A1633] outline-none focus:border-[#1D5BFF]"
                      >
                        <option value="Available">Available</option>
                        <option value="Rented">Rented</option>
                        <option value="Maintenance">Maintenance</option>
                      </select>

                      <button
                        type="button"
                        onClick={() => toggleVehicleVisibility(vehicle.id)}
                        className={cn(
                          "inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors",
                          isVisible
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                            : "border-slate-200 bg-slate-100 text-slate-600 hover:bg-slate-200"
                        )}
                      >
                        {isVisible ? (
                          <>
                            <Eye className="size-3.5" />
                            Visible
                          </>
                        ) : (
                          <>
                            <EyeOff className="size-3.5" />
                            Hidden
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
