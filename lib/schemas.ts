import { z } from 'zod';

export const signInSchema = z.object({
  identifier: z.string().trim().min(3, 'Enter your email or phone number'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const signUpSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required'),
  email: z.string().trim().email('Enter a valid email address'),
  phone: z
    .string()
    .trim()
    .min(7, 'Enter a valid phone number')
    .regex(/^[+\d\s\-()]+$/, 'Phone number contains invalid characters'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const profileSetupSchema = z.object({
  dob: z.string().trim().min(4, 'Date of birth is required'),
  fullName: z.string().trim().min(2, 'Full name is required').optional(),
  phone: z.string().trim().min(7, 'Phone number is required').optional(),
});

export const bookingPaymentSchema = z.object({
  paymentMethod: z.enum(['card', 'paypal', 'apple_pay', 'google_pay']),
  agreedToTerms: z.literal(true, {
    message: 'Please agree to the Rental Terms & Conditions',
  }),
});

export const inspectionSchema = z.object({
  mileage: z.coerce
    .number()
    .finite()
    .min(100, 'Enter a valid odometer reading')
    .max(500000, 'Mileage reading looks too high'),
  fuelLevel: z.number().min(0).max(100),
  condition: z.enum(['Good', 'Minor Issue', 'Damage']),
  notes: z.string().max(400, 'Keep notes under 400 characters').optional(),
});

export const vehicleFormSchema = z.object({
  name: z.string().trim().min(2, 'Vehicle name is required'),
  subtitle: z.string().trim().min(2, 'Trim or subtitle is required'),
  category: z.enum(['SUV', 'Sedan', 'Luxury', 'Truck']),
  year: z.coerce.number().int().min(2018).max(2028),
  weeklyPrice: z.coerce.number().positive('Price must be positive').max(5000),
  seats: z.coerce.number().int().min(2).max(9),
  transmission: z.enum(['Auto', 'Manual']),
  fuel: z.enum(['Gas', 'Hybrid', 'Electric']),
  mpg: z.coerce.number().int().min(10).max(150),
  plate: z.string().trim().min(3, 'License plate is required'),
  location: z.string().trim().min(2, 'Location is required'),
  mileage: z.coerce.number().int().min(0).max(500000),
  status: z.enum(['Available', 'Rented', 'Maintenance']),
});

export type SignInInput = z.infer<typeof signInSchema>;
export type SignUpInput = z.infer<typeof signUpSchema>;
export type ProfileSetupInput = z.infer<typeof profileSetupSchema>;
export type VehicleFormInput = z.infer<typeof vehicleFormSchema>;
