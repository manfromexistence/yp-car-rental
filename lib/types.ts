export type BookingStatus =
  | "Pending"
  | "Confirmed"
  | "Active"
  | "Completed"
  | "Cancelled"
  | "Pending Payment"
  | "On Hold"
  | "Failed"
  | "Waiting Confirmation";

export type VehicleStatus = "Available" | "Rented" | "Maintenance";

export interface GpsTelemetry {
  lat: number;
  lng: number;
  speedMph: number;
  heading: string;
  address: string;
  lastPing: string;
}

export interface Vehicle {
  id: string;
  name: string;
  subtitle: string;
  category: "SUV" | "Sedan" | "Luxury" | "Truck";
  year: number;
  plate: string;
  vin: string;
  seats: number;
  fuel: string;
  pricePerDay: number;
  weeklyPrice: number;
  rating: number;
  reviews: number;
  mileage: number;
  status: VehicleStatus;
  imageUrl: string;
  gps: GpsTelemetry;
}

export interface PaymentRecord {
  id: string;
  amount: number;
  kind: "payment" | "refund" | "deposit" | "release";
  status: "verified" | "pending" | "void";
  note?: string;
  createdAt: string;
}

export interface Booking {
  id: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  vehicleId: string;
  vehicleName: string;
  pickupLocation: string;
  returnLocation: string;
  pickupDate: string;
  returnDate: string;
  pickupTime: string;
  returnTime: string;
  days: number;
  baseAmount: number;
  addOnIds: string[];
  addOnsAmount: number;
  discount?: number;
  taxAmount: number;
  totalAmount: number;
  paymentMethod: string;
  status: BookingStatus;
  contractSigned: boolean;
  signatureDataUrl?: string;
  assignedStaff?: string;
  createdAt: string;
  payments?: PaymentRecord[];
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  totalRentals: number;
  lifetimeSpend: number;
  verified: boolean;
  joinedDate: string;
  status: string;
}

export interface StaffMember {
  id: string;
  name: string;
  email: string;
  roleTitle: string;
  department: "Operations" | "Fleet Care" | "Dispatch" | "Management" | string;
  status: "On Duty" | "Off Duty" | string;
  activeTasks: number;
  permissions: string[];
}

export interface AppSettings {
  businessName: string;
  primaryBranch: string;
  supportEmail: string;
  supportPhone: string;
  taxRatePercent: number;
  minimumRentalDays: number;
  autoAssignStaff: boolean;
  smsNotifications: boolean;
}

export interface AddOnOption {
  id: string;
  name: string;
  description: string;
  pricePerWeek: number;
}
