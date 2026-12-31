'use client';

import { create } from 'zustand';
import { emitAction } from './action-bus';

import type {
  AppSettings,
  Booking,
  BookingStatus,
  ChatMessage,
  CustomerRecord,
  InspectionRecord,
  NotificationItem,
  OnboardingStep,
  SearchCriteria,
  StaffMember,
  UserProfile,
  UserRole,
  Vehicle,
  ViewMode,
} from '@/lib/types';
import { SEED_PROFILE, SEED_SETTINGS, SEED_VEHICLES } from '@/lib/mock-data';

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant?: 'success' | 'info' | 'error';
}

interface AppState {
  // Navigation & shell
  hasCompletedOnboarding: boolean;
  onboardingStep: OnboardingStep;
  activeRole: UserRole;
  viewMode: ViewMode;
  authMode: 'signin' | 'signup';
  isAuthenticated: boolean;

  // Domain state (shared live across all 3 portals)
  profile: UserProfile;
  searchCriteria: SearchCriteria;
  vehicles: Vehicle[];
  favorites: string[];
  bookings: Booking[];
  inspections: InspectionRecord[];
  customers: CustomerRecord[];
  staffMembers: StaffMember[];
  chatMessages: ChatMessage[];
  notifications: NotificationItem[];
  settings: AppSettings;

  // Transient UI state (not persisted)
  activeToast: ToastMessage | null;

  // Actions
  setOnboardingStep: (step: OnboardingStep) => void;
  setAuthMode: (mode: 'signin' | 'signup') => void;
  overview?: import('@/lib/native-bridge').Overview;
  completeOnboarding: (role?: UserRole) => void;
  resetOnboarding: () => void;
  setActiveRole: (role: UserRole) => void;
  setViewMode: (mode: ViewMode) => void;
  setAuthenticated: (value: boolean) => void;
  updateProfile: (patch: Partial<UserProfile>) => void;
  updateSearchCriteria: (patch: Partial<SearchCriteria>) => void;
  toggleFavorite: (vehicleId: string) => void;
  createLocalBooking: (input: {
    vehicle: Vehicle;
    pickupLocation: string;
    returnLocation: string;
    pickupDate: string;
    returnDate: string;
    pickupTime: string;
    returnTime: string;
    days: number;
    addOnIds: string[];
    baseAmount: number;
    addOnsAmount: number;
    taxAmount: number;
    totalAmount: number;
    paymentMethod: import('@/lib/types').PaymentMethodId;
  }) => Booking;
  updateBookingStatus: (bookingId: string, status: BookingStatus) => void;
  assignStaffToBooking: (bookingId: string, staffName: string) => void;
  signBookingContract: (bookingId: string, signatureDataUrl: string) => void;
  completeInspection: (payload: Omit<InspectionRecord, 'id' | 'completedAt'>) => InspectionRecord;
  saveVehicle: (vehicle: Vehicle) => void;
  deleteVehicle: (vehicleId: string) => void;
  sendChatMessage: (text: string) => void;
  markNotificationsRead: () => void;
  updateSettings: (patch: Partial<AppSettings>) => void;
  showToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: () => void;
}

const DEFAULT_SEARCH: SearchCriteria = {
  mode: 'rent',
  pickupLocation: 'Miami, FL',
  returnLocation: 'Miami, FL',
  pickupDate: '2027-01-10',
  returnDate: '2027-01-17',
  pickupTime: '10:00 AM',
  returnTime: '10:00 AM',
};

let toastTimer: ReturnType<typeof setTimeout> | null = null;

export const useAppStore = create<AppState>()((set, get) => ({
  hasCompletedOnboarding: false,
  onboardingStep: 'splash',
  activeRole: 'customer',
  viewMode: 'frame',
  authMode: 'signup',
  isAuthenticated: false,

  profile: {
    ...SEED_PROFILE,
    fullName: '',
    email: '',
    phone: '',
    dob: '',
    emailVerified: false,
    avatarInitials: '',
  },
  searchCriteria: DEFAULT_SEARCH,
  vehicles: SEED_VEHICLES,
  favorites: [],
  bookings: [],
  inspections: [],
  customers: [],
  staffMembers: [],
  chatMessages: [],
  notifications: [],
  settings: SEED_SETTINGS,

  activeToast: null,

  setOnboardingStep: (step) => set({ onboardingStep: step }),
  setAuthMode: (mode) => set({ authMode: mode }),

  completeOnboarding: (role) =>
    set((state) => ({
      hasCompletedOnboarding: true,
      isAuthenticated: true,
      activeRole: role ?? state.activeRole,
    })),

  resetOnboarding: () =>
    set({
      hasCompletedOnboarding: false,
      onboardingStep: 'welcome',
    }),

  setActiveRole: (role) => set({ activeRole: role }),
  setViewMode: (mode) => set({ viewMode: mode }),
  setAuthenticated: (value) => set({ isAuthenticated: value }),

  updateProfile: (patch) => {
    set((state) => {
      const nextName = patch.fullName ?? state.profile.fullName;
      const initials = nextName
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((p) => p[0]?.toUpperCase() ?? '')
        .join('');
      return {
        profile: {
          ...state.profile,
          ...patch,
          avatarInitials: initials || state.profile.avatarInitials,
        },
      };
    });
    emitAction({
      action: 'account.update',
      payload: { profile: patch },
      silent: true,
    });
  },

  updateSearchCriteria: (patch) =>
    set((state) => ({
      searchCriteria: { ...state.searchCriteria, ...patch },
    })),

  toggleFavorite: (vehicleId) => {
    const state = get();
    const exists = state.favorites.includes(vehicleId);
    const favorites = exists
      ? state.favorites.filter((id) => id !== vehicleId)
      : [...state.favorites, vehicleId];
    set({ favorites });
    emitAction({
      action: 'account.update',
      payload: { favorites },
      silent: true,
    });
  },

  createLocalBooking: (input) => {
    const state = get();
    const number = 4278 + state.bookings.length;
    const id = `#YP-${number}`;
    const now = new Date().toISOString();
    const booking: Booking = {
      id,
      vehicleId: input.vehicle.id,
      vehicleName: input.vehicle.name,
      customerId: state.profile.email || 'guest',
      customerName: state.profile.fullName || 'Guest',
      customerEmail: state.profile.email || '',
      pickupLocation: input.pickupLocation,
      returnLocation: input.returnLocation,
      pickupDate: input.pickupDate,
      returnDate: input.returnDate,
      pickupTime: input.pickupTime,
      returnTime: input.returnTime,
      days: input.days,
      addOnIds: input.addOnIds,
      baseAmount: input.baseAmount,
      addOnsAmount: input.addOnsAmount,
      taxAmount: input.taxAmount,
      totalAmount: input.totalAmount,
      paymentMethod: input.paymentMethod,
      status: 'Confirmed',
      inspectionStatus: 'Pending',
      createdAt: now,
      payments: [
        {
          id: `pay-${Date.now()}`,
          at: now,
          kind: 'Payment',
          amount: input.totalAmount,
          reference: `YP-PAY-${number}`,
          method: input.paymentMethod,
        },
      ],
    };
    set({
      bookings: [booking, ...state.bookings],
      notifications: [
        {
          id: `ntf-bkg-${Date.now()}`,
          title: `Booking confirmed · ${id}`,
          detail: `${input.vehicle.name} · ${input.pickupDate} → ${input.returnDate}`,
          timestamp: 'Just now',
          read: false,
          role: 'all',
        },
        ...state.notifications,
      ],
    });
    return booking;
  },

  updateBookingStatus: (bookingId, status) => {
    set((state) => ({
      bookings: state.bookings.map((b) => (b.id === bookingId ? { ...b, status } : b)),
    }));
    emitAction({ action: 'booking.status', payload: { bookingId, status } });
  },

  assignStaffToBooking: (bookingId, staffName) => {
    set((state) => ({
      bookings: state.bookings.map((b) => (b.id === bookingId ? { ...b, assignedStaff: staffName } : b)),
    }));
    emitAction({
      action: 'booking.assign',
      payload: { bookingId, staffName },
    });
  },

  signBookingContract: (bookingId, signatureDataUrl) => {
    set((state) => ({
      bookings: state.bookings.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              contractSigned: true,
              contractSignatureDataUrl: signatureDataUrl,
            }
          : b,
      ),
    }));
    emitAction({
      action: 'booking.sign',
      payload: { bookingId, signatureDataUrl },
    });
  },

  completeInspection: (payload) => {
    const state = get();
    const record: InspectionRecord = {
      ...payload,
      id: `ins-${Date.now()}`,
      completedAt: new Date().toISOString(),
    };

    set({
      inspections: [record, ...state.inspections],
      bookings: state.bookings.map((b) =>
        b.id === payload.bookingId
          ? {
              ...b,
              inspectionStatus: 'Completed',
              inspectionCondition: payload.condition,
              status:
                payload.stage === 'Return' ? 'Completed' : b.status === 'Confirmed' ? 'Active' : b.status,
            }
          : b,
      ),
      vehicles: state.vehicles.map((v) =>
        v.id === payload.vehicleId
          ? {
              ...v,
              mileage: Math.max(v.mileage, payload.mileage),
              status: payload.condition === 'Damage' ? 'Maintenance' : v.status,
            }
          : v,
      ),
      notifications: [
        {
          id: `ntf-ins-${Date.now()}`,
          title: `Inspection Completed · ${payload.bookingId}`,
          detail: `Condition: ${payload.condition} · ${payload.mileage.toLocaleString()} mi · Fuel ${payload.fuelLevel}%.`,
          timestamp: 'Just now',
          read: false,
          role: 'all',
        },
        ...state.notifications,
      ],
    });

    get().showToast({
      title: 'Inspection saved',
      description: `${payload.bookingId} updated to ${payload.condition}.`,
      variant: 'success',
    });

    emitAction({
      action: 'inspection.create',
      payload: { ...payload },
    });

    return record;
  },

  saveVehicle: (vehicle) => {
    set((state) => {
      const exists = state.vehicles.some((v) => v.id === vehicle.id);
      const vehicles = exists
        ? state.vehicles.map((v) => (v.id === vehicle.id ? vehicle : v))
        : [vehicle, ...state.vehicles];
      return { vehicles };
    });
    emitAction({ action: 'vehicle.save', payload: { vehicle } });
  },

  deleteVehicle: (vehicleId) => {
    set((state) => ({
      vehicles: state.vehicles.filter((v) => v.id !== vehicleId),
      favorites: state.favorites.filter((id) => id !== vehicleId),
    }));
    emitAction({ action: 'vehicle.delete', payload: { vehicleId } });
  },

  sendChatMessage: (text) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const nowLabel = new Date().toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });
    const userMsg: ChatMessage = {
      id: `msg-u-${Date.now()}`,
      sender: 'user',
      senderName: get().profile.fullName.split(' ')[0] || 'You',
      text: trimmed,
      timestamp: nowLabel,
    };
    set((state) => ({
      chatMessages: [...state.chatMessages, userMsg],
    }));
    emitAction({ action: 'chat.send', payload: { text: trimmed } });
  },

  markNotificationsRead: () => {
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, read: true })),
    }));
    emitAction({ action: 'notifications.read', payload: {}, silent: true });
  },

  updateSettings: (patch) => {
    set((state) => ({
      settings: { ...state.settings, ...patch },
    }));
    emitAction({ action: 'settings.update', payload: { patch } });
  },

  showToast: (toast) => {
    if (toastTimer) clearTimeout(toastTimer);
    const id = `toast-${Date.now()}`;
    set({ activeToast: { ...toast, id } });
    toastTimer = setTimeout(() => {
      set((state) => (state.activeToast?.id === id ? { activeToast: null } : {}));
    }, 3200);
  },

  dismissToast: () => set({ activeToast: null }),
}));
