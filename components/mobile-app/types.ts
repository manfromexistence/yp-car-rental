export type UserRole = "customer" | "staff" | "admin";

export type ScreenId =
  | "splash"
  | "onboarding"
  | "role-select"
  | "sign-up"
  | "sign-in"
  | "verify-email"
  | "profile-setup"
  | "customer-home"
  | "vehicle-list"
  | "vehicle-details"
  | "booking-details"
  | "payment"
  | "confirmation"
  | "customer-bookings"
  | "customer-chat"
  | "customer-profile"
  | "staff-home"
  | "staff-inspection"
  | "admin-home"
  | "admin-menu";

export interface MobileUserProfile {
  fullName: string;
  email: string;
  phone: string;
  dob: string;
  licenseFront?: string;
  licenseBack?: string;
  idPassport?: string;
}

export interface SearchState {
  mode: "rent" | "airport";
  pickupLocation: string;
  returnLocation: string;
  pickupDate: string;
  returnDate: string;
  days: number;
}

export interface BookingDraft {
  vehicleId: string;
  addOnIds: string[];
  paymentMethod: "card" | "paypal" | "apple_pay" | "google_pay";
  agreedToTerms: boolean;
  lastBookingId: string;
}

export interface InspectionState {
  step: 1 | 2 | 3 | 4;
  bookingId: string;
  mileage: string;
  fuelLevel: number;
  condition: "Good" | "Minor Issue" | "Damage";
  notes: string;
  photosCount: number;
}
