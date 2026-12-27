"use client";

import React from "react";

import Link from "next/link";
import { ArrowRight, Fuel, Star, Users } from "lucide-react";
import type { CmsCategory, CmsData } from "@/store/cms-store";
import { formatCurrency } from "@/lib/utils";

const CATEGORIES: Array<"All" | CmsCategory> = ["All", "SUV", "Sedan", "Luxury", "Truck"];

export function FleetShowcase({ data }: { data: CmsData["fleet"] }) {
  const [expanded, setExpanded] = React.useState(false);
  const [category, setCategory] = React.useState<"All" | CmsCategory>("All");
  const visibleVehicles = data.vehicles.filter((v) => v.visible !== false);
  const filtered =
    category === "All" ? visibleVehicles : visibleVehicles.filter((v) => v.category === category);

  const countFor = (cat: "All" | CmsCategory) =>
    cat === "All" ? visibleVehicles.length : visibleVehicles.filter((v) => v.category === cat).length;

  return (
    <section className="yp-fleet-section" id="fleet">
      <div className="yp-fleet-container">
        <div className="yp-fleet-head">
          <div className="headline">
            <p className="label">{data.label}</p>
            <h2 className="heading-2">{data.heading}</h2>
          </div>
          <div className="yp-fleet-head-side">
            <p className="body-text-16">{data.description}</p>
            {data.ctaLabel && (
              <Link href={data.ctaHref || "/fleet"} className="yp-car-link">
                {data.ctaLabel}
                <ArrowRight size={14} />
              </Link>
            )}
          </div>
        </div>

        <div className="yp-fleet-filters" role="tablist" aria-label="Filter fleet by category">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={category === cat}
              onClick={() => {
                setExpanded(false);
                setCategory(cat);
              }}
              className={`yp-fleet-filter ${category === cat ? "is-active" : ""}`}
            >
              {cat}
              <span>{countFor(cat)}</span>
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="yp-fleet-empty">
            No {category === "All" ? "" : category} vehicles are visible right now. Try another category
            or check back soon.
          </div>
        ) : (
          <div className="yp-fleet-grid">
            {filtered.slice(0, expanded ? filtered.length : 3).map((vehicle) => (
              <article key={vehicle.id} className="yp-car-card group">
                <div className="yp-car-media">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={vehicle.image}
                    loading="lazy"
                    alt={`${vehicle.year} ${vehicle.name} — YP Auto Rental Miami`}
                  />
                  <span className="yp-car-tag">{vehicle.category}</span>
                  <span className="yp-car-rating">
                    <span>★</span>
                    {vehicle.rating.toFixed(1)}
                  </span>
                </div>
                <div className="yp-car-body">
                  <div className="yp-car-title">
                    <h3>{vehicle.name}</h3>
                    <span>{vehicle.year}</span>
                  </div>
                  <p className="yp-car-sub">{vehicle.subtitle}</p>
                  <div className="yp-car-specs">
                    <span>
                      <Users size={12} />
                      {vehicle.seats} seats
                    </span>
                    <span>
                      <Fuel size={12} />
                      {vehicle.fuel} · {vehicle.mpg} MPG
                    </span>
                    <span>
                      <Star size={12} />
                      {vehicle.reviews} reviews
                    </span>
                  </div>
                  <div className="yp-car-foot">
                    <div className="yp-car-price">
                      <strong>{formatCurrency(vehicle.pricePerDay)}</strong> <small>/ day</small>
                    </div>
                    <Link
                      href={`/fleet/${vehicle.id}`}
                      className="yp-car-link"
                      aria-label={`View ${vehicle.name}`}
                    >
                      View
                      <ArrowRight size={14} />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
        {filtered.length > 3 && (
          <button
            className="yp-show-fleet"
            type="button"
            aria-expanded={expanded}
            onClick={() => {
              if (expanded) document.getElementById("fleet")?.scrollIntoView();
              setExpanded(!expanded);
            }}
          >
            {expanded ? "Show fewer vehicles" : "Show all " + filtered.length + " vehicles"}
          </button>
        )}
      </div>
    </section>
  );
}
