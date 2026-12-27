"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CalendarDays, Car, MapPin, Plane, Search } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import type { CmsData } from "@/store/cms-store";
import { CmsEditable, useCmsEdit } from "@/components/cms/CmsEditable";

const ARROW_ICON = "/vitalis/assets/6704dc194e4c7523ed29dfdd_Right_Icon.svg";
const VEHICLE_CLASSES = ["All", "SUV", "Sedan", "Luxury", "Truck"];

export function Hero({
  data,
  quickSearch,
  pickup,
}: {
  data: CmsData["hero"];
  quickSearch: CmsData["quickSearch"];
  pickup?: { label: string; airport: boolean };
}) {
  const router = useRouter();
  const { editMode } = useCmsEdit();
  const updateSearch = useAppStore((s) => s.updateSearchCriteria);
  const storeSearch = useAppStore((s) => s.searchCriteria);

  const [mode, setMode] = React.useState<"rent" | "airport">("rent");
  const [pickupLocation, setPickupLocation] = React.useState(quickSearch.pickupLocation);
  const [pickupDate, setPickupDate] = React.useState(quickSearch.pickupDate);
  const [returnDate, setReturnDate] = React.useState(quickSearch.returnDate);
  const [vehicleClass, setVehicleClass] = React.useState(quickSearch.vehicleClass || "All");

  React.useEffect(() => {
    if (editMode) return;
    setPickupLocation(quickSearch.pickupLocation);
  }, [editMode, quickSearch.pickupLocation]);

  React.useEffect(() => {
    if (editMode) return;
    setPickupDate(quickSearch.pickupDate);
  }, [editMode, quickSearch.pickupDate]);

  React.useEffect(() => {
    if (editMode) return;
    setReturnDate(quickSearch.returnDate);
  }, [editMode, quickSearch.returnDate]);

  React.useEffect(() => {
    if (editMode) return;
    setVehicleClass(quickSearch.vehicleClass || "All");
  }, [editMode, quickSearch.vehicleClass]);

  const pickupInput = React.useRef<HTMLInputElement>(null);
  React.useEffect(() => {
    if (!pickup || editMode) return;
    setPickupLocation(pickup.label);
    setMode(pickup.airport ? "airport" : "rent");
    pickupInput.current?.focus({ preventScroll: true });
    pickupInput.current?.closest("form")?.scrollIntoView({ block: "center" });
  }, [pickup, editMode]);

  const heroImage = data.image || "/images/splash-hero.jpg";
  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (editMode) return;
    const params = new URLSearchParams({
      pickup: pickupLocation,
      pickupDate,
      returnDate,
      class: vehicleClass,
    });
    updateSearch({
      mode,
      pickupLocation,
      returnLocation: mode === "airport" ? pickupLocation : storeSearch.returnLocation,
      pickupDate,
      returnDate,
    });
    router.push(`/fleet?${params.toString()}`);
  };

  const setRentalMode = (next: "rent" | "airport") => {
    setMode(next);
    if (next === "airport") {
      setPickupLocation(quickSearch.airportLocation || "Miami Intl Airport (MIA)");
    } else {
      setPickupLocation(quickSearch.pickupLocation || "Miami, FL");
    }
  };

  return (
    <section className="hero section-padding yp-drive" id="top">
      <img className="yp-drive-photo" alt="" fetchPriority="high" src={heroImage} />
      <div className="w-layout-blockcontainer site-container w-container">
        <div className="content-wrapper home-hero">
          <div className="home-hero-title">
            <div className="yp-drive-kicker">
              <MapPin size={16} />
              {data.badge}
            </div>
            <h1 className="display-heading-1">{data.headline}</h1>
            <p className="body-text-18 max-width-500">{data.subheadline}</p>
            <div className="buttons">
              <Link href={data.primaryCtaHref || "/fleet"} className="button w-inline-block">
                <div className="button-area">
                  <p className="button-text">{data.primaryCta}</p>
                  <div className="button-icon-wrapper">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={ARROW_ICON} loading="lazy" alt="" className="button-right-icon" />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={ARROW_ICON} loading="lazy" alt="" className="button-right-icon-hover" />
                  </div>
                </div>
              </Link>
              <a href={data.secondaryCtaHref || "#fleet"} className="button secondary w-inline-block">
                <div className="button-area">
                  <p className="secondary-button-text">{data.secondaryCta}</p>
                </div>
              </a>
            </div>
          </div>

          {/* Quick Booking Bar embedded in the hero */}
          <CmsEditable sectionId="quick-search" label="Quick Search" className="yp-quick-search-wrap">
            <form
              id="quick-search"
              onSubmit={handleQuickSearch}
              className="yp-quick-search"
              aria-label="Quick vehicle search"
            >
              <div className="yp-qs-tabs" role="tablist" aria-label="Rental mode">
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === "rent"}
                  className={`yp-qs-tab ${mode === "rent" ? "is-active" : ""}`}
                  onClick={() => setRentalMode("rent")}
                >
                  <Car size={14} />
                  {quickSearch.rentLabel}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === "airport"}
                  className={`yp-qs-tab ${mode === "airport" ? "is-active" : ""}`}
                  onClick={() => setRentalMode("airport")}
                >
                  <Plane size={14} />
                  {quickSearch.airportLabel}
                </button>
              </div>
              <div className="yp-qs-fields">
                <label className="yp-qs-field">
                  <MapPin size={18} />
                  <span className="yp-qs-field-text">
                    <span>{quickSearch.pickupLabel}</span>
                    <input
                      type="text"
                      ref={pickupInput}
                      value={pickupLocation}
                      onChange={(e) => {
                        if (editMode) return;
                        setPickupLocation(e.target.value);
                      }}
                      placeholder="Miami, FL"
                      aria-label={quickSearch.pickupLabel}
                    />
                  </span>
                </label>
                <label className="yp-qs-field">
                  <CalendarDays size={18} />
                  <span className="yp-qs-field-text">
                    <span>{quickSearch.pickupDateLabel}</span>
                    <input
                      type="date"
                      value={pickupDate}
                      onChange={(e) => {
                        if (editMode) return;
                        setPickupDate(e.target.value);
                      }}
                      aria-label={quickSearch.pickupDateLabel}
                    />
                  </span>
                </label>
                <label className="yp-qs-field">
                  <CalendarDays size={18} />
                  <span className="yp-qs-field-text">
                    <span>{quickSearch.returnDateLabel}</span>
                    <input
                      type="date"
                      value={returnDate}
                      onChange={(e) => {
                        if (editMode) return;
                        setReturnDate(e.target.value);
                      }}
                      aria-label={quickSearch.returnDateLabel}
                    />
                  </span>
                </label>
                <label className="yp-qs-field yp-qs-field--class">
                  <Car size={18} />
                  <span className="yp-qs-field-text">
                    <span>{quickSearch.classLabel}</span>
                    <select
                      value={vehicleClass}
                      onChange={(e) => {
                        if (editMode) return;
                        setVehicleClass(e.target.value);
                      }}
                      aria-label={quickSearch.classLabel}
                    >
                      {VEHICLE_CLASSES.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </span>
                </label>
                <button type="submit" className="yp-qs-submit">
                  <Search size={16} />
                  {quickSearch.ctaLabel}
                </button>
              </div>
            </form>
          </CmsEditable>
        </div>
      </div>
    </section>
  );
}
