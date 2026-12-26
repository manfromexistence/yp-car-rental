import type { Booking, InspectionRecord, Vehicle } from './types';
import { useAppStore } from '@/store/useAppStore';

/**
 * Typed async repository layer backing @tanstack/react-query hooks.
 * Ready to swap directly for a Rust/Axum REST API via NEXT_PUBLIC_API_BASE_URL.
 */
const SIMULATED_LATENCY_MS = 60;

const delay = (ms = SIMULATED_LATENCY_MS) =>
  new Promise((resolve) => setTimeout(resolve, ms));

export const rentalApi = {
  async listVehicles(): Promise<Vehicle[]> {
    await delay(20);
    return useAppStore.getState().vehicles;
  },

  async listBookings(): Promise<Booking[]> {
    await delay(20);
    return useAppStore.getState().bookings;
  },

  async listInspections(): Promise<InspectionRecord[]> {
    await delay(20);
    return useAppStore.getState().inspections;
  },

  async createBooking(payload: Omit<Booking, 'id' | 'createdAt'>): Promise<Booking> {
    await delay();
    return useAppStore.getState().addBooking(payload);
  },

  async submitInspection(payload: Omit<InspectionRecord, 'id' | 'completedAt'>): Promise<InspectionRecord> {
    await delay();
    return useAppStore.getState().completeInspection(payload);
  },

  async upsertVehicle(vehicle: Vehicle): Promise<Vehicle> {
    await delay();
    useAppStore.getState().saveVehicle(vehicle);
    return vehicle;
  },

  async removeVehicle(vehicleId: string): Promise<void> {
    await delay();
    useAppStore.getState().deleteVehicle(vehicleId);
  },
};
