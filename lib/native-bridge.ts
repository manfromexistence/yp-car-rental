import type { Vehicle, Booking, SearchCriteria, InspectionRecord, UserRole } from './types';

type Profile = { preview?: boolean; role: UserRole; fullName: string; email: string };
export type Overview = {
  revenue: number;
  totalBookings: number;
  activeRentals: number;
  availableVehicles: number;
};
export type Quote = Pick<Booking, 'days' | 'baseAmount' | 'addOnsAmount' | 'taxAmount' | 'totalAmount'>;
type Request = SearchCriteria & { vehicleId: string; addOnIds: string[] };
type Inspection = Omit<InspectionRecord, 'id' | 'completedAt' | 'inspectorName'>;
const routes = {
  wp_login: 'auth/login',
  wp_get_vehicles: 'vehicles',
  wp_get_quote: 'quote',
  wp_get_bookings: 'bookings',
  wp_create_booking: 'bookings',
  wp_submit_inspection: 'inspections',
  wp_admin_overview: 'admin/overview',
};
type Command = keyof typeof routes;
type Host = Window & {
  __TAURI_INTERNALS__?: unknown;
  webkit?: { messageHandlers?: { ypBridge?: { postMessage: (m: unknown) => void } } };
  ypReply?: (id: number, value: unknown, error?: string) => void;
};
let serial = 0,
  token = '';
const replies = new Map<number, (value: unknown, error?: string) => void>();
const root = process.env.NEXT_PUBLIC_WP_API_URL;
export const mobileWP = process.env.NEXT_PUBLIC_MOBILE_EXPORT === '1';
async function call<T>(command: Command, payload: object = {}): Promise<T> {
  const host = window as Host;
  if (host.__TAURI_INTERNALS__) {
    const { invoke } = await import('@tauri-apps/api/core');
    return invoke<T>(command, { payload });
  }
  const bridge = host.webkit?.messageHandlers?.ypBridge;
  if (bridge) {
    host.ypReply = (id, value, error) => replies.get(id)?.(value, error);
    return new Promise<T>((resolve, reject) => {
      const id = ++serial;
      const timer = setTimeout(() => host.ypReply?.(id, null, 'WordPress timed out'), 30000);
      replies.set(id, (value, error) => {
        clearTimeout(timer);
        replies.delete(id);
        if (error) reject(new Error(error));
        else resolve(value as T);
      });
      bridge.postMessage({ id, command, payload });
    });
  }
  if (!root || !navigator.onLine) {
    if (process.env.NODE_ENV === 'development') {
      if (command === 'wp_login')
        return { role: 'customer', fullName: 'Offline preview', email: '', preview: true } as T;
      if (command === 'wp_get_bookings') return [] as T;
    }
    if (command === 'wp_get_vehicles') return (await import('./mock-data')).SEED_VEHICLES as T;
    throw new Error('Offline preview only. Connect to WordPress to sign in.');
  }
  const url = new URL(root.replace(/\/$/, '') + '/' + routes[command]);
  if (url.protocol !== 'https:' && !['localhost', '127.0.0.1'].includes(url.hostname))
    throw new Error('HTTPS required');
  const post = ['wp_login', 'wp_get_quote', 'wp_create_booking', 'wp_submit_inspection'].includes(command);
  if (command === 'wp_login') token = '';
  const response = await fetch(url, {
    method: post ? 'POST' : 'GET',
    credentials: 'omit',
    redirect: 'error',
    cache: 'no-store',
    headers: {
      ...(post ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: 'Bearer ' + token } : {}),
    },
    body: post ? JSON.stringify(payload) : undefined,
    signal: AbortSignal.timeout(25000),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || 'WordPress request failed');
  if (command === 'wp_login') {
    if (!data.token) throw new Error('Missing WordPress session');
    token = data.token;
    delete data.token;
  }
  return data;
}
export const wp = {
  login: (username: string, password: string) => call<Profile>('wp_login', { username, password }),
  vehicles: () => call<Vehicle[]>('wp_get_vehicles'),
  quote: (request: Request) => call<Quote>('wp_get_quote', request),
  bookings: () => call<Booking[]>('wp_get_bookings'),
  create: (request: Request & Pick<Booking, 'paymentMethod' | 'totalAmount'>) =>
    call<Booking>('wp_create_booking', request),
  inspect: (record: Inspection) => call<{ id: string }>('wp_submit_inspection', record),
  overview: () => call<Overview>('wp_admin_overview'),
};
