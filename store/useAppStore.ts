"use client";

import { create } from "zustand";
import {
  SEED_BOOKINGS,
  SEED_CUSTOMERS,
  SEED_SETTINGS,
  SEED_STAFF,
  SEED_VEHICLES,
} from "@/lib/mock-data";
import type {
  AppSettings,
  Booking,
  BookingStatus,
  Customer,
  StaffMember,
  Vehicle,
} from "@/lib/types";

interface SearchCriteria {
  pickupDate: string;
  returnDate: string;
  pickupLocation: string;
}

interface AppState {
  bookings: Booking[];
  vehicles: Vehicle[];
  customers: Customer[];
  staffMembers: StaffMember[];
  settings: AppSettings;
  searchCriteria: SearchCriteria;
  updateBookingStatus: (bookingId: string, status: BookingStatus) => void;
  signBookingContract: (bookingId: string, signatureDataUrl: string) => void;
  updateSettings: (settings: AppSettings) => void;
  addBooking: (booking: Booking) => void;
  updateVehicleStatus: (vehicleId: string, status: Vehicle["status"]) => void;
}

export const useAppStore = create<AppState>((set) => ({
  bookings: SEED_BOOKINGS,
  vehicles: SEED_VEHICLES,
  customers: SEED_CUSTOMERS,
  staffMembers: SEED_STAFF,
  settings: SEED_SETTINGS,
  searchCriteria: {
    pickupDate: "2027-01-10",
    returnDate: "2027-01-17",
    pickupLocation: "Miami Intl Airport (MIA)",
  },
  updateBookingStatus: (bookingId, status) =>
    set((state) => ({
      bookings: state.bookings.map((b) =>
        b.id === bookingId ? { ...b, status } : b
      ),
    })),
  signBookingContract: (bookingId, signatureDataUrl) =>
    set((state) => ({
      bookings: state.bookings.map((b) =>
        b.id === bookingId
          ? { ...b, contractSigned: true, signatureDataUrl }
          : b
      ),
    })),
  updateSettings: (settings) => set({ settings }),
  addBooking: (booking) =>
    set((state) => ({ bookings: [booking, ...state.bookings] })),
  updateVehicleStatus: (vehicleId, status) =>
    set((state) => ({
      vehicles: state.vehicles.map((v) =>
        v.id === vehicleId ? { ...v, status } : v
      ),
    })),
}));
