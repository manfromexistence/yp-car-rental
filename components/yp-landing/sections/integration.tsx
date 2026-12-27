import React from "react";
import { Building2, ArrowUpRight, Landmark, MapPin, Plane, Ship, Waves } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { CmsData } from "@/store/cms-store";
import Link from "next/link";
import styles from "./rental-info.module.css";
import { useCmsEdit } from "@/components/cms/CmsEditable";

const LOCATION_ICONS: Record<string, LucideIcon> = {
  plane: Plane,
  ship: Ship,
  building: Building2,
  waves: Waves,
  landmark: Landmark,
  pin: MapPin,
};

export function Integration({
  data,
  onPick,
}: {
  data: CmsData["locations"];
  onPick: (point: { label: string; airport: boolean }) => void;
}) {
  const { editMode } = useCmsEdit();
  const places = data.items.filter((place) => place.visible !== false);
  if (!places.length) return null;
  return (
    <section id="locations" className={styles.locations}>
      <div className={styles.places}>
        <div>
          <p className={styles.eyebrow}>{data.label}</p>
          <h2>{data.heading}</h2>
          <p>{data.description}</p>
          <Link href="/locations/">
            View location details <ArrowUpRight size={16} />
          </Link>
        </div>
        <div>
          <div className={styles.points}>
            {places.map((place) => {
              const Icon = LOCATION_ICONS[place.icon] ?? MapPin;
              return (
                <button
                  key={place.id}
                  type="button"
                  onClick={() => {
                    if (!editMode) onPick({ label: place.label, airport: place.icon === "plane" });
                  }}
                >
                  <Icon size={18} aria-hidden="true" />
                  {place.label}
                </button>
              );
            })}
          </div>
          {data.note && <p className={styles.note}>{data.note}</p>}
        </div>
      </div>
    </section>
  );
}
