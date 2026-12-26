'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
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
import {
  SEED_BOOKINGS,
  SEED_CHAT,
  SEED_CUSTOMERS,
  SEED_NOTIFICATIONS,
  SEED_PROFILE,
  SEED_SETTINGS,
  SEED_STAFF,
  SEED_VEHICLES,
} from '@/lib/mock-data';
import { generateBookingId } from '@/lib/rental-logic';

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
  completeOnboarding: (role?: UserRole) => void;
  resetOnboarding: () => void;
  setActiveRole: (role: UserRole) => void;
  setViewMode: (mode: ViewMode) => void;
  setAuthenticated: (value: boolean) => void;
  updateProfile: (patch: Partial<UserProfile>) => void;
  updateSearchCriteria: (patch: Partial<SearchCriteria>) => void;
  toggleFavorite: (vehicleId: string) => void;
  addBooking: (payload: Omit<Booking, 'id' | 'createdAt'>) => Booking;
  updateBookingStatus: (bookingId: string, status: BookingStatus) => void;
  assignStaffToBooking: (bookingId: string, staffName: string) => void;
  signBookingContract: (bookingId: string, signatureDataUrl: string) => void;
  completeInspection: (
    payload: Omit<InspectionRecord, 'id' | 'completedAt'>
  ) => InspectionRecord;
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

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      hasCompletedOnboarding: false,
      onboardingStep: 'splash',
      activeRole: 'customer',
      viewMode: 'frame',
      authMode: 'signup',
      isAuthenticated: false,

      profile: SEED_PROFILE,
      searchCriteria: DEFAULT_SEARCH,
      vehicles: SEED_VEHICLES,
      favorites: ['veh-altima'],
      bookings: SEED_BOOKINGS,
      inspections: [],
      customers: SEED_CUSTOMERS,
      staffMembers: SEED_STAFF,
      chatMessages: SEED_CHAT,
      notifications: SEED_NOTIFICATIONS,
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

      updateProfile: (patch) =>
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
        }),

      updateSearchCriteria: (patch) =>
        set((state) => ({
          searchCriteria: { ...state.searchCriteria, ...patch },
        })),

      toggleFavorite: (vehicleId) =>
        set((state) => {
          const exists = state.favorites.includes(vehicleId);
          return {
            favorites: exists
              ? state.favorites.filter((id) => id !== vehicleId)
              : [...state.favorites, vehicleId],
          };
        }),

      addBooking: (payload) => {
        const state = get();
        const id = generateBookingId(state.bookings);
        const newBooking: Booking = {
          ...payload,
          id,
          createdAt: new Date().toISOString(),
        };

        const newNotification: NotificationItem = {
          id: `ntf-${Date.now()}`,
          title: `New Booking ${id}`,
          detail: `${payload.vehicleName} reserved by ${payload.customerName} ($${payload.totalAmount.toFixed(2)}).`,
          timestamp: 'Just now',
          read: false,
          role: 'all',
        };

        set({
          bookings: [newBooking, ...state.bookings],
          notifications: [newNotification, ...state.notifications],
        });

        get().showToast({
          title: `Booking ${id} confirmed`,
          description: `${payload.vehicleName} synced across Staff & Admin portals.`,
          variant: 'success',
        });

        return newBooking;
      },

      updateBookingStatus: (bookingId, status) =>
        set((state) => ({
          bookings: state.bookings.map((b) =>
            b.id === bookingId ? { ...b, status } : b
          ),
        })),

      assignStaffToBooking: (bookingId, staffName) =>
        set((state) => ({
          bookings: state.bookings.map((b) =>
            b.id === bookingId ? { ...b, assignedStaff: staffName } : b
          ),
        })),

      signBookingContract: (bookingId, signatureDataUrl) =>
        set((state) => ({
          bookings: state.bookings.map((b) =>
            b.id === bookingId
              ? {
                  ...b,
                  contractSigned: true,
                  contractSignatureDataUrl: signatureDataUrl,
                }
              : b
          ),
        })),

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
                  status: b.status === 'Confirmed' ? 'Active' : b.status,
                }
              : b
          ),
          vehicles: state.vehicles.map((v) =>
            v.id === payload.vehicleId
              ? {
                  ...v,
                  mileage: Math.max(v.mileage, payload.mileage),
                  status: payload.condition === 'Damage' ? 'Maintenance' : v.status,
                }
              : v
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

        return record;
      },

      saveVehicle: (vehicle) =>
        set((state) => {
          const exists = state.vehicles.some((v) => v.id === vehicle.id);
          const vehicles = exists
            ? state.vehicles.map((v) => (v.id === vehicle.id ? vehicle : v))
            : [vehicle, ...state.vehicles];
          return { vehicles };
        }),

      deleteVehicle: (vehicleId) =>
        set((state) => ({
          vehicles: state.vehicles.filter((v) => v.id !== vehicleId),
          favorites: state.favorites.filter((id) => id !== vehicleId),
        })),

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

        setTimeout(() => {
          const reply: ChatMessage = {
            id: `msg-s-${Date.now()}`,
            sender: 'support',
            senderName: 'YP Support · Marcus',
            text: `Thanks! We noted "${trimmed.slice(0, 60)}" on your account. Our Miami Airport desk is ready to assist.`,
            timestamp: new Date().toLocaleTimeString('en-US', {
              hour: 'numeric',
              minute: '2-digit',
            }),
          };
          set((state) => ({
            chatMessages: [...state.chatMessages, reply],
          }));
        }, 650);
      },

      markNotificationsRead: () =>
        set((state) => ({
          notifications: state.notifications.map((n) => ({ ...n, read: true })),
        })),

      updateSettings: (patch) =>
        set((state) => ({
          settings: { ...state.settings, ...patch },
        })),

      showToast: (toast) => {
        if (toastTimer) clearTimeout(toastTimer);
        const id = `toast-${Date.now()}`;
        set({ activeToast: { ...toast, id } });
        toastTimer = setTimeout(() => {
          set((state) => (state.activeToast?.id === id ? { activeToast: null } : {}));
        }, 3200);
      },

      dismissToast: () => set({ activeToast: null }),
    }),
    {
      name: 'yp-auto-rental-store-v2',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        hasCompletedOnboarding: state.hasCompletedOnboarding,
        activeRole: state.activeRole,
        viewMode: state.viewMode,
        isAuthenticated: state.isAuthenticated,
        profile: state.profile,
        searchCriteria: state.searchCriteria,
        vehicles: state.vehicles,
        favorites: state.favorites,
        bookings: state.bookings,
        inspections: state.inspections,
        customers: state.customers,
        staffMembers: state.staffMembers,
        chatMessages: state.chatMessages,
        notifications: state.notifications,
        settings: state.settings,
      }),
    }
  )
);
