"use client";

import { create } from "zustand";
import { SEED_VEHICLES } from "@/lib/mock-data";
import type { VehicleStatus } from "@/lib/types";

export type CmsCategory = "SUV" | "Sedan" | "Luxury" | "Truck";

export interface CmsFleetVehicle {
  id: string;
  name: string;
  subtitle: string;
  category: CmsCategory;
  year: number;
  plate: string;
  seats: number;
  fuel: string;
  pricePerDay: number;
  weeklyPrice: number;
  rating: number;
  reviews: number;
  status: VehicleStatus;
  image: string;
  visible?: boolean;
}

interface CmsState {
  data: {
    fleet: {
      vehicles: CmsFleetVehicle[];
    };
  };
}

const initialCmsVehicles: CmsFleetVehicle[] = SEED_VEHICLES.map((v) => ({
  id: v.id,
  name: v.name,
  subtitle: v.subtitle,
  category: v.category,
  year: v.year,
  plate: v.plate,
  seats: v.seats,
  fuel: v.fuel,
  pricePerDay: v.pricePerDay,
  weeklyPrice: v.weeklyPrice,
  rating: v.rating,
  reviews: v.reviews,
  status: v.status,
  image: v.imageUrl,
  visible: true,
}));

export const useCmsStore = create<CmsState>(() => ({
  data: {
    fleet: {
      vehicles: initialCmsVehicles,
    },
  },
}));
