export type UserRole = 'customer' | 'staff' | 'admin';

export type ViewMode = 'frame' | 'desktop';

export type OnboardingStep =
  | 'splash'
  | 'welcome'
  | 'role'
  | 'auth'
  | 'verify'
  | 'profile';

export type VehicleCategory = 'SUV' | 'Sedan' | 'Luxury' | 'Truck';

export type TransmissionType = 'Auto' | 'Manual';

export type FuelType = 'Gas' | 'Hybrid' | 'Electric';

export type VehicleStatus = 'Available' | 'Rented' | 'Maintenance';

export type BookingStatus = 'Confirmed' | 'Pending' | 'Active' | 'Completed' | 'Cancelled' | 'Pending Payment' | 'On Hold' | 'Failed' | 'Waiting Confirmation';

export type InspectionCondition = 'Good' | 'Minor Issue' | 'Damage';

export type PaymentMethodId = 'card' | 'paypal' | 'apple_pay' | 'google_pay';

export type RentalMode = 'rent' | 'airport';

export interface Vehicle {
  addOns?: AddOnOption[];
  dailyPrice?: number;
  id: string;
  name: string;
  subtitle: string;
  category: VehicleCategory;
  year: number;
  rating: number;
  reviews: number;
  weeklyPrice: number;
  seats: number;
  transmission: TransmissionType;
  fuel: FuelType;
  mpg: number;
  imageUrl: string;
  gallery: string[];
  plate: string;
  vin: string;
  mileage: number;
  location: string;
  status: VehicleStatus;
  gps: {
    lat: number;
    lng: number;
    speedMph: number;
    lastPing: string;
    heading: string;
    address: string;
  };
  documents: {
    registrationExpiry: string;
    insuranceExpiry: string;
    lastServiceDate: string;
  };
  features: string[];
}

export interface AddOnOption {
  id: string;
  name: string;
  description: string;
  pricePerWeek: number;
  priceFlat?: number;
}

export interface SearchCriteria {
  unit?: import('./operations').Unit;
  coupon?: string;
  mode: RentalMode;
  pickupLocation: string;
  returnLocation: string;
  pickupDate: string;
  returnDate: string;
  pickupTime: string;
  returnTime: string;
}

export interface InspectionRecord {
  stage?: 'Pickup' | 'Return';
  id: string;
  bookingId: string;
  vehicleId: string;
  inspectorName: string;
  completedAt: string;
  mileage: number;
  fuelLevel: number;
  condition: InspectionCondition;
  notes: string;
  photos: string[];
}

export interface Booking {
  payments?: import('./operations').Entry[];
  discount?: number;
  coupon?: string;
  securityDeposit?: number;
  unit?: import('./operations').Unit;
  id: string;
  vehicleId: string;
  vehicleName: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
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
  paymentMethod: PaymentMethodId;
  status: BookingStatus;
  inspectionStatus: 'Pending' | 'Completed';
  inspectionCondition?: InspectionCondition;
  assignedStaff?: string;
  createdAt: string;
  contractSigned?: boolean;
  contractSignatureDataUrl?: string;
}

export interface UserProfile {
  fullName: string;
  email: string;
  phone: string;
  dob: string;
  licenseFrontUrl: string | null;
  licenseBackUrl: string | null;
  idPassportUrl: string | null;
  emailVerified: boolean;
  avatarInitials: string;
}

export interface CustomerRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  totalRentals: number;
  lifetimeSpend: number;
  verified: boolean;
  joinedDate: string;
  status: 'Active' | 'Flagged';
}

export interface StaffMember {
  id: string;
  name: string;
  email: string;
  roleTitle: string;
  department: 'Operations' | 'Fleet Care' | 'Dispatch' | 'Management';
  activeTasks: number;
  status: 'On Duty' | 'Off Duty';
  permissions: string[];
}

export interface ChatMessage {
  customerId?: string;
  id: string;
  sender: 'user' | 'support';
  senderName: string;
  text: string;
  timestamp: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  timestamp: string;
  read: boolean;
  role: UserRole | 'all';
}

export interface AppSettings {
  businessName: string;
  supportEmail: string;
  supportPhone: string;
  taxRatePercent: number;
  minimumRentalDays: number;
  primaryBranch: string;
  autoAssignStaff: boolean;
  smsNotifications: boolean;
}
