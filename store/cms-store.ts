"use client";

import { create } from "zustand";
import { SEED_SETTINGS, SEED_VEHICLES } from "@/lib/mock-data";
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

export interface CmsSiteContent {
  heroTitle: string;
  heroSubtitle: string;
  promoBanner: string;
  supportPhone: string;
  supportEmail: string;
  pickupLocation: string;
  footerTagline: string;
}

interface CmsState {
  data: {
    site: CmsSiteContent;
    fleet: {
      vehicles: CmsFleetVehicle[];
    };
  };
  updateSiteContent: (patch: Partial<CmsSiteContent>) => void;
  toggleVehicleVisibility: (vehicleId: string) => void;
  updateVehiclePrice: (vehicleId: string, weeklyPrice: number) => void;
  updateVehicleStatus: (vehicleId: string, status: VehicleStatus) => void;
  resetDefaults: () => void;
}

export const INITIAL_CMS_SITE: CmsSiteContent = {
  heroTitle: "Rent a Car Easily & Quickly",
  heroSubtitle: "Find, book, and drive your favorite car with YP Auto Rental.",
  promoBanner: "Airport pickup available daily · 7-day minimum on weekly specials",
  supportPhone: SEED_SETTINGS.supportPhone,
  supportEmail: SEED_SETTINGS.supportEmail,
  pickupLocation: SEED_SETTINGS.primaryBranch,
  footerTagline: "One App. Three Roles. Complete Car Rental Management.",
};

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

export const useCmsStore = create<CmsState>((set) => ({
  data: {
    site: INITIAL_CMS_SITE,
    fleet: {
      vehicles: initialCmsVehicles,
    },
  },
  updateSiteContent: (patch) =>
    set((state) => ({
      data: {
        ...state.data,
        site: { ...state.data.site, ...patch },
      },
    })),
  toggleVehicleVisibility: (vehicleId) =>
    set((state) => ({
      data: {
        ...state.data,
        fleet: {
          vehicles: state.data.fleet.vehicles.map((v) =>
            v.id === vehicleId ? { ...v, visible: v.visible === false } : v
          ),
        },
      },
    })),
  updateVehiclePrice: (vehicleId, weeklyPrice) =>
    set((state) => {
      const safeWeekly = Number.isFinite(weeklyPrice) && weeklyPrice > 0 ? weeklyPrice : 0;
      return {
        data: {
          ...state.data,
          fleet: {
            vehicles: state.data.fleet.vehicles.map((v) =>
              v.id === vehicleId
                ? {
                    ...v,
                    weeklyPrice: Number(safeWeekly.toFixed(2)),
                    pricePerDay: Number((safeWeekly / 7).toFixed(2)),
                  }
                : v
            ),
          },
        },
      };
    }),
  updateVehicleStatus: (vehicleId, status) =>
    set((state) => ({
      data: {
        ...state.data,
        fleet: {
          vehicles: state.data.fleet.vehicles.map((v) =>
            v.id === vehicleId ? { ...v, status } : v
          ),
        },
      },
    })),
  resetDefaults: () =>
    set({
      data: {
        site: INITIAL_CMS_SITE,
        fleet: {
          vehicles: initialCmsVehicles,
        },
      },
    }),
}));
