import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { z } from 'zod';
import { DEFAULT_CMS_DATA, type CmsData } from './cms-defaults';
import {
  SEED_ADD_ONS,
  SEED_BOOKINGS,
  SEED_CUSTOMERS,
  SEED_SETTINGS,
  SEED_STAFF,
  SEED_VEHICLES,
} from './mock-data';
import { testRun, type Identity } from './rental-access';
import { post } from './operations';
import type {
  AppSettings,
  Booking,
  BookingStatus,
  ChatMessage,
  CustomerRecord,
  InspectionRecord,
  NotificationItem,
  StaffMember,
  UserProfile,
  Vehicle,
} from './types';
import { generateBookingId } from './rental-logic';
import { bookingPaymentSchema } from './schemas';
import { rentalQuote } from './quote-rental';

type Personal = { profile: UserProfile; favorites: string[] };
type HistoryEntry = { at: string; description: string; actor: string };
type Task = {
  starred?: boolean;
  id: string;
  module: string;
  title: string;
  status: string;
  at: string;
  fields: Record<string, string>;
  customerId?: string;
};

function initial() {
  const fixture = !!testRun();
  return {
    vehicles: JSON.parse(JSON.stringify(SEED_VEHICLES)) as Vehicle[],
    settings: { ...SEED_SETTINGS },
    bookings: (fixture ? JSON.parse(JSON.stringify(SEED_BOOKINGS)) : []) as Booking[],
    inspections: [] as InspectionRecord[],
    notifications: (fixture
      ? [
          {
            id: 'ntf-1',
            title: 'Booking #YP-4278 Confirmed',
            detail: 'Nissan Altima pickup scheduled for Jan 10, 2027 at Miami, FL.',
            timestamp: '10m ago',
            read: false,
            role: 'customer' as const,
          },
          {
            id: 'ntf-2',
            title: 'Inspection Ready · #YP-4278',
            detail: 'Nissan Altima moved to Bay A4 awaiting pre-trip inspection.',
            timestamp: '22m ago',
            read: false,
            role: 'staff' as const,
          },
        ]
      : []) as NotificationItem[],
    chatMessages: (fixture
      ? [
          {
            id: 'msg-1',
            sender: 'support',
            senderName: 'YP Support · Marcus',
            text: 'Welcome to YP Auto Rental! Need help with pickup timing or airport curbside delivery in Miami?',
            timestamp: '9:32 AM',
            customerId: 'cust-1',
          },
          {
            id: 'msg-2',
            sender: 'user',
            senderName: 'Tahajjud',
            text: 'Hi! Is my Nissan Altima #YP-4278 eligible for early pickup at 9:30 AM?',
            timestamp: '9:35 AM',
            customerId: 'cust-1',
          },
        ]
      : []) as ChatMessage[],
    customers: (fixture ? JSON.parse(JSON.stringify(SEED_CUSTOMERS)) : []) as CustomerRecord[],
    staffMembers: (fixture ? JSON.parse(JSON.stringify(SEED_STAFF)) : []) as StaffMember[],
    data: JSON.parse(JSON.stringify(DEFAULT_CMS_DATA)) as CmsData,
    publishedAt: null as string | null,
    rules: [] as any[],
    coupons: [] as any[],
    history: [] as HistoryEntry[],
    tasks: [] as Task[],
  };
}

type State = ReturnType<typeof initial>;

let connection: DatabaseSync | null = null;

function databasePath(): string {
  const run = testRun();
  if (run) return join(tmpdir(), 'yp-' + run, 'rentals.sqlite');
  return process.env.YP_DATABASE_PATH || join(process.cwd(), '.yp-data', 'rentals.sqlite');
}

function open(): DatabaseSync {
  if (connection) return connection;
  const path = databasePath();
  mkdirSync(dirname(path), { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(path);
  db.exec(`PRAGMA busy_timeout=5000; PRAGMA journal_mode=WAL;
    CREATE TABLE IF NOT EXISTS workspace(id INTEGER PRIMARY KEY CHECK(id=1),revision INTEGER NOT NULL,body TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS accounts(user_id TEXT PRIMARY KEY,body TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS changes(revision INTEGER PRIMARY KEY,actor TEXT,at TEXT,action TEXT);`);
  db.prepare('INSERT OR IGNORE INTO workspace VALUES (1,0,?)').run(JSON.stringify(initial()));
  connection = db;
  return db;
}

function mergeState(stored: Partial<State> | null | undefined): State {
  const base = initial();
  if (!stored || typeof stored !== 'object') return base;
  const merged: State = { ...base, ...stored };
  merged.settings = { ...base.settings, ...(stored.settings ?? {}) };
  merged.data = {
    ...base.data,
    ...(stored.data && typeof stored.data === 'object' ? stored.data : {}),
  } as CmsData;
  for (const key of [
    'vehicles',
    'bookings',
    'inspections',
    'notifications',
    'chatMessages',
    'customers',
    'staffMembers',
    'rules',
    'coupons',
    'history',
    'tasks',
  ] as const) {
    if (!Array.isArray((merged as any)[key])) (merged as any)[key] = (base as any)[key];
  }
  if (merged.publishedAt === undefined) merged.publishedAt = null;
  return merged;
}

function readState(db: DatabaseSync): { state: State; revision: number } {
  const row = db.prepare('SELECT revision, body FROM workspace WHERE id=1').get() as
    { revision: number; body: string } | undefined;
  if (!row) {
    const state = initial();
    db.prepare('INSERT OR REPLACE INTO workspace VALUES (1,0,?)').run(JSON.stringify(state));
    return { state, revision: 0 };
  }
  const state = mergeState(JSON.parse(row.body));
  // An untouched installation can pick up revised editorial defaults.
  if (row.revision === 0) state.data = structuredClone(DEFAULT_CMS_DATA);
  // Older published pages may still point at sections removed from the homepage.
  const redirects: Record<string, [string,string]> = {
    '#services':['Extras','#extras'],
    '#how-it-works':['FAQ','#faq'], '#pricing':['Search dates','#quick-search']
  };
  for(const link of [...state.data.navbar.links,...state.data.footer.columns.flatMap(c=>c.links)]){
    const target = redirects[link.href];
    if(Array.isArray(target)) [link.label,link.href]=target;
  }
  state.data.navbar.links=state.data.navbar.links.filter(l=>!(l.id==='nav-pricing'&&l.href==='#quick-search'));

  return { state, revision: Number(row.revision) };
}

function writeState(db: DatabaseSync, state: State, actor: string, action: string | null): number {
  const row = db.prepare('SELECT revision FROM workspace WHERE id=1').get() as
    { revision: number } | undefined;
  const next = Number(row?.revision ?? 0) + 1;
  db.prepare('UPDATE workspace SET revision=?, body=? WHERE id=1').run(next, JSON.stringify(state));
  if (action) {
    db.prepare('INSERT INTO changes(revision,actor,at,action) VALUES (?,?,?,?)').run(
      next,
      actor,
      new Date().toISOString(),
      action,
    );
    db.exec('DELETE FROM changes WHERE revision < (SELECT MAX(revision) FROM changes) - 500');
  }
  return next;
}

export class Rejected extends Error {
  constructor(
    message: string,
    public status = 403,
  ) {
    super(message);
  }
}

function check(ok: unknown, message = 'Permission denied', status = 403): asserts ok {
  if (!ok) throw new Rejected(message, status);
}

function emptyProfile(user: Identity | null): UserProfile {
  return {
    fullName: user?.name || '',
    email: '',
    phone: '',
    dob: '',
    licenseFrontUrl: null,
    licenseBackUrl: null,
    idPassportUrl: null,
    emailVerified: false,
    avatarInitials: (user?.name || '')
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? '')
      .join(''),
  };
}

function readPersonal(db: DatabaseSync, user: Identity | null): Personal {
  const row = user
    ? (db.prepare('SELECT body FROM accounts WHERE user_id=?').get(user.id) as { body: string } | undefined)
    : undefined;
  let p: Personal;
  if (row) {
    try {
      const parsed = JSON.parse(String(row.body));
      p = {
        profile: { ...emptyProfile(user), ...(parsed.profile ?? {}) },
        favorites: Array.isArray(parsed.favorites)
          ? parsed.favorites.filter((x: unknown) => typeof x === 'string')
          : [],
      };
    } catch {
      p = { profile: emptyProfile(user), favorites: [] };
    }
  } else {
    p = { profile: emptyProfile(user), favorites: [] };
  }
  if (user) {
    p.profile.email = user.email;
    p.profile.emailVerified = Boolean(user.verified);
    if (!p.profile.fullName && user.name) p.profile.fullName = user.name;
    if (!p.profile.avatarInitials) p.profile.avatarInitials = emptyProfile(user).avatarInitials;
  }
  return p;
}

function writePersonal(db: DatabaseSync, userId: string, personal: Personal) {
  db.prepare('INSERT OR REPLACE INTO accounts(user_id,body) VALUES (?,?)').run(
    userId,
    JSON.stringify(personal),
  );
}

function view(s: State, p: Personal, u: Identity | null) {
  if (u && u.role !== 'customer') {
    return { ...s, ...p };
  }
  const listing = s.data.fleet.vehicles.filter((v) => v.visible !== false);
  const visibleIds = new Set(listing.map((v) => v.id));
  const bookings = u ? s.bookings.filter((b) => b.customerId === u.id) : [];
  const messages = u ? s.chatMessages.filter((m) => m.customerId === u.id) : [];
  return {
    ...p,
    vehicles: s.vehicles
      .map((v) => {
        const l = listing.find((x) => x.id === v.id);
        return l
          ? {
              ...v,
              weeklyPrice: l.weeklyPrice || v.weeklyPrice,
              status: l.status,
              imageUrl: l.image || v.imageUrl,
            }
          : v;
      })
      .filter((v) => visibleIds.has(v.id)),
    data: {
      ...s.data,
      fleet: { ...s.data.fleet, vehicles: listing },
    },
    settings: s.settings,
    rules: s.rules,
    coupons: s.coupons,
    bookings,
    chatMessages: messages,
    inspections: [],
    notifications: [],
    staffMembers: [],
    customers: [],
    tasks: [],
    history: [],
    publishedAt: s.publishedAt,
  };
}

/* -------------------------------------------------------------------------- */
/*  Public DB API                                                             */
/* -------------------------------------------------------------------------- */

export function getWorkspace(user: Identity | null) {
  const db = open();
  const { state, revision } = readState(db);
  const personal = readPersonal(db, user);
  return {
    revision,
    user: user ? { id: user.id, role: user.role, name: user.name, email: user.email } : null,
    state: view(state, personal, user),
  };
}

/* -------------------------------------------------------------------------- */
/*  Mutations                                                                 */
/* -------------------------------------------------------------------------- */

const str = z.string().trim().min(1).max(250);
const day = z.string().date();

const checkoutSchema = bookingPaymentSchema
  .extend({
    vehicleId: str,
    extras: z.array(str).max(30),
    payNow: z.number().nonnegative(),
    expected: z.number(),
    customerId: str.optional(),
    assignedStaff: z.string().trim().max(120).optional(),
    search: z.object({
      mode: z.enum(['rent', 'airport']).default('rent'),
      unit: z.enum(['Daily', 'Weekly', 'Hourly', 'Monthly']).optional(),
      coupon: z.string().max(100).optional(),
      pickupDate: day,
      returnDate: day,
      pickupLocation: str,
      returnLocation: str,
      pickupTime: str,
      returnTime: str,
    }),
  })
  .strict();

function nowIso() {
  return new Date().toISOString();
}

function actorOf(user: Identity) {
  return user.name || user.id;
}

function pushHistory(s: State, description: string, actor: string) {
  s.history.unshift({ description, at: nowIso(), actor });
  if (s.history.length > 300) s.history.length = 300;
}

function queueTasks(s: State, event: string, bookingId: string) {
  for (const t of [...s.tasks]) {
    if (t.module === 'Automations' && t.status === 'Enabled' && t.fields.Event === event) {
      s.tasks.unshift({
        id: crypto.randomUUID(),
        at: nowIso(),
        module: 'Communications',
        title: t.title.replaceAll('{booking}', bookingId),
        status: 'Scheduled',
        fields: {
          Channel: t.fields.Channel ?? '',
          Recipient: bookingId,
          Due: nowIso().slice(0, 10),
        },
      });
    }
  }
}

function createReservation(s: State, p: Personal, u: Identity, input: unknown): string {
  const parsed = checkoutSchema.parse(input);
  const { vehicleId, extras, search, paymentMethod, payNow, expected } = parsed;
  const vehicle = s.vehicles.find((v) => v.id === vehicleId);
  const listing = s.data.fleet.vehicles.find((v) => v.id === vehicleId);
  check(vehicle && listing && listing.visible !== false, 'Vehicle unavailable', 409);
  check(
    new Set(extras).size === extras.length && extras.every((id) => SEED_ADD_ONS.some((a) => a.id === id)),
    'Invalid extras',
    400,
  );

  let customer: { id: string; name: string; email: string };
  if (u.role === 'customer' || !parsed.customerId) {
    customer = {
      id: u.id,
      name: p.profile.fullName || u.name,
      email: u.email,
    };
  } else {
    const target = parsed.customerId ? s.customers.find((c) => c.id === parsed.customerId) : undefined;
    check(target, 'Select a valid customer', 400);
    customer = { id: target!.id, name: target!.name, email: target!.email };
  }

  const { price, error } = rentalQuote(
    vehicle!,
    extras,
    search,
    s.bookings,
    s.settings.minimumRentalDays,
    s.settings.taxRatePercent,
    listing,
    s.rules,
    s.coupons,
  );
  check(!error, error || 'Invalid reservation', 409);
  check(Math.abs(price.totalAmount - expected) < 0.005, 'The price changed. Review your quote.', 409);
  check(
    payNow <= price.totalAmount + 0.001 && Number(payNow.toFixed(2)) === payNow,
    'Invalid payment amount',
    400,
  );

  const id = generateBookingId(s.bookings);
  const at = nowIso();
  const booking: Booking = {
    id,
    vehicleId,
    vehicleName: vehicle!.name,
    customerId: customer.id,
    customerName: customer.name,
    customerEmail: customer.email,
    ...search,
    days: price.days,
    unit: price.unit,
    discount: price.discount,
    coupon: search.coupon,
    securityDeposit: (listing as any)?.securityDeposit,
    addOnIds: extras,
    baseAmount: price.baseAmount,
    addOnsAmount: price.addOnsAmount,
    taxAmount: price.taxAmount,
    totalAmount: price.totalAmount,
    paymentMethod,
    status: 'Confirmed',
    createdAt: at,
    inspectionStatus: 'Pending',
    contractSigned: false,
    assignedStaff: (u.role === 'customer' ? undefined : parsed.assignedStaff) ?? s.staffMembers[0]?.name,
    payments: payNow
      ? [
          {
            id: crypto.randomUUID(),
            at,
            kind: 'Payment',
            amount: payNow,
            method: 'Demo ' + paymentMethod,
            reference: 'demo-' + crypto.randomUUID(),
          },
        ]
      : [],
  };
  s.bookings.unshift(booking);

  let customerRecord = s.customers.find((c) => c.id === customer.id);
  if (!customerRecord) {
    customerRecord = {
      id: customer.id,
      name: customer.name,
      email: customer.email,
      phone: p.profile.phone,
      verified: u.verified,
      totalRentals: 0,
      lifetimeSpend: 0,
      joinedDate: at.slice(0, 10),
      status: 'Active',
    };
    s.customers.push(customerRecord);
  }
  customerRecord.totalRentals += 1;
  customerRecord.lifetimeSpend = Math.round((customerRecord.lifetimeSpend + payNow) * 100) / 100;

  s.notifications.unshift({
    id: crypto.randomUUID(),
    title: 'New booking ' + id,
    detail: booking.vehicleName + ' · ' + customer.name,
    timestamp: at,
    role: 'all',
    read: false,
  });
  pushHistory(s, `${id} · New → Confirmed`, actorOf(u));
  queueTasks(s, 'New booking', id);
  queueTasks(s, 'Confirmed', id);
  return id;
}

function requireStaff(u: Identity) {
  check(u.role === 'staff' || u.role === 'admin', 'Staff access required', 403);
}

function requireAdmin(u: Identity) {
  check(u.role === 'admin', 'Admin access required', 403);
}

function obj(value: unknown): Record<string, any> {
  check(value && typeof value === 'object' && !Array.isArray(value), 'Invalid payload', 400);
  return value as Record<string, any>;
}

export function applyAction(user: Identity, action: unknown, payload: unknown) {
  check(typeof action === 'string' && action.length > 0, 'Missing action', 400);
  const db = open();
  db.exec('BEGIN IMMEDIATE');
  try {
    const result = performAction(db, user, action, payload);
    db.exec('COMMIT');
    return result;
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
}
function performAction(db: DatabaseSync, user: Identity, action: string, payload: unknown) {
  const { state } = readState(db);
  const personal = readPersonal(db, user);
  let mutatedState = false;
  let result: unknown = null;
  const body = payload === undefined ? {} : obj(payload);

  try {
    switch (action) {
      case 'booking.pos': {
        requireAdmin(user);
        const items = z.array(checkoutSchema).min(1).max(50).parse(body.items);
        result = { ids: items.map((item) => createReservation(state, personal, user, item)) };
        mutatedState = true;
        break;
      }
      case 'booking.create': {
        result = { id: createReservation(state, personal, user, payload) };
        mutatedState = true;
        break;
      }
      case 'account.update': {
        const patch = body.patch && typeof body.patch === 'object' ? body.patch : body;
        const profilePatch = patch.profile && typeof patch.profile === 'object' ? patch.profile : null;
        if (profilePatch) {
          const allowed: Array<keyof UserProfile> = [
            'fullName',
            'phone',
            'dob',
            'licenseFrontUrl',
            'licenseBackUrl',
            'idPassportUrl',
            'avatarInitials',
          ];
          for (const key of allowed) {
            if (key in profilePatch) {
              const field = profilePatch[key];
              check(
                typeof field === 'string' || (field === null && key.endsWith('Url')),
                'Invalid profile value',
                400,
              );
              Reflect.set(personal.profile, key, field);
            }
          }
        }
        if (Array.isArray(patch.favorites)) {
          personal.favorites = patch.favorites.filter((x: unknown) => typeof x === 'string');
        }
        writePersonal(db, user.id, personal);
        mutatedState = true;
        break;
      }
      case 'chat.send':
      case 'chat.reply': {
        const text = String(body.text ?? '')
          .trim()
          .slice(0, 2000);
        check(text, 'Message is empty', 400);
        const isCustomer = user.role === 'customer';
        const msg: ChatMessage = {
          id: crypto.randomUUID(),
          sender: isCustomer ? 'user' : 'support',
          senderName: isCustomer
            ? personal.profile.fullName.split(' ')[0] || 'You'
            : user.name || 'Rental support',
          text,
          timestamp: new Date().toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
          }),
        };
        if (isCustomer) {
          msg.customerId = user.id;
        } else {
          check(
            typeof body.customerId === 'string' &&
              state.chatMessages.some((m) => m.customerId === body.customerId && m.sender === 'user'),
            'Select an existing customer conversation.',
            400,
          );
          msg.customerId = body.customerId;
        }
        state.chatMessages.push(msg);
        if (!isCustomer) pushHistory(state, 'Replied in customer portal', actorOf(user));
        mutatedState = true;
        result = { id: msg.id };
        break;
      }
      case 'notifications.read': {
        state.notifications = state.notifications.map((n) => ({ ...n, read: true }));
        mutatedState = true;
        break;
      }
      case 'settings.update': {
        requireAdmin(user);
        const patch = obj(body.patch);
        const allowed = [
          'businessName',
          'supportEmail',
          'supportPhone',
          'taxRatePercent',
          'minimumRentalDays',
          'primaryBranch',
          'autoAssignStaff',
          'smsNotifications',
        ] as const;
        for (const key of allowed) {
          if (key in patch) {
            const value = patch[key];
            if (key === 'taxRatePercent') {
              const n = Number(value);
              check(Number.isFinite(n) && n >= 0 && n <= 100, 'Invalid tax rate', 400);
              state.settings[key] = n;
            } else if (key === 'minimumRentalDays') {
              const n = Number(value);
              check(Number.isFinite(n) && n >= 1 && n <= 90, 'Invalid minimum days', 400);
              state.settings[key] = Math.round(n);
            } else if (key === 'autoAssignStaff' || key === 'smsNotifications') {
              state.settings[key] = Boolean(value);
            } else {
              state.settings[key] = String(value);
            }
          }
        }
        pushHistory(state, 'Rental settings updated', actorOf(user));
        mutatedState = true;
        break;
      }
      case 'vehicle.save': {
        requireStaff(user);
        const vehicle = obj(body.vehicle) as Vehicle;
        check(typeof vehicle.id === 'string' && vehicle.id, 'Vehicle id required', 400);
        check(typeof vehicle.name === 'string' && vehicle.name, 'Vehicle name required', 400);
        const exists = state.vehicles.find((v) => v.id === vehicle.id);
        if (exists) {
          state.vehicles = state.vehicles.map((v) => (v.id === vehicle.id ? { ...v, ...vehicle } : v));
        } else {
          state.vehicles.unshift(vehicle);
        }
        pushHistory(state, 'Saved vehicle ' + vehicle.name, actorOf(user));
        mutatedState = true;
        result = { id: vehicle.id };
        break;
      }
      case 'vehicle.delete': {
        requireStaff(user);
        const vehicleId = String(body.vehicleId ?? '');
        check(vehicleId, 'Vehicle id required', 400);
        state.vehicles = state.vehicles.filter((v) => v.id !== vehicleId);
        pushHistory(state, 'Removed vehicle ' + vehicleId, actorOf(user));
        mutatedState = true;
        break;
      }
      case 'vehicle.status': {
        requireStaff(user);
        const vehicleId = String(body.vehicleId ?? '');
        const status = body.active ? 'Maintenance' : 'Available';
        state.vehicles = state.vehicles.map((v) => (v.id === vehicleId ? { ...v, status } : v));
        state.data.fleet.vehicles = state.data.fleet.vehicles.map((v) =>
          v.id === vehicleId ? { ...v, status } : v,
        );
        pushHistory(state, 'Maintenance ' + vehicleId + ' → ' + status, actorOf(user));
        mutatedState = true;
        break;
      }
      case 'fleet.upsert': {
        requireStaff(user);
        const vehicle = obj(body.vehicle) as any;
        check(typeof vehicle.id === 'string' && vehicle.id, 'Vehicle id required', 400);
        const exists = state.data.fleet.vehicles.some((v) => v.id === vehicle.id);
        state.data.fleet.vehicles = exists
          ? state.data.fleet.vehicles.map((v) => (v.id === vehicle.id ? { ...v, ...vehicle } : v))
          : [...state.data.fleet.vehicles, vehicle];
        mutatedState = true;
        result = { id: vehicle.id };
        break;
      }
      case 'fleet.remove': {
        requireStaff(user);
        const id = String(body.id ?? '');
        state.data.fleet.vehicles = state.data.fleet.vehicles.filter((v) => v.id !== id);
        mutatedState = true;
        break;
      }
      case 'booking.status': {
        requireStaff(user);
        const bookingId = String(body.bookingId ?? '');
        const status = String(body.status ?? '') as BookingStatus;
        check(
          [
            'Confirmed',
            'Pending',
            'Active',
            'Completed',
            'Cancelled',
            'Pending Payment',
            'On Hold',
            'Failed',
            'Waiting Confirmation',
          ].includes(status),
          'Invalid status',
          400,
        );
        const booking = state.bookings.find((b) => b.id === bookingId);
        check(booking, 'Booking not found', 404);
        const prev = booking!.status;
        booking!.status = status;
        if (status !== 'Confirmed' && status !== 'Pending') {
          queueTasks(state, status, bookingId);
        }
        pushHistory(state, `${bookingId} · ${prev} → ${status}`, actorOf(user));
        mutatedState = true;
        break;
      }
      case 'booking.assign': {
        requireStaff(user);
        const bookingId = String(body.bookingId ?? '');
        const staffName = String(body.staffName ?? '');
        const booking = state.bookings.find((b) => b.id === bookingId);
        check(booking, 'Booking not found', 404);
        booking!.assignedStaff = staffName;
        pushHistory(state, `${bookingId} assigned to ${staffName}`, actorOf(user));
        mutatedState = true;
        break;
      }
      case 'booking.sign': {
        requireStaff(user);
        const bookingId = String(body.bookingId ?? '');
        const booking = state.bookings.find((b) => b.id === bookingId);
        check(booking, 'Booking not found', 404);
        check(typeof body.signatureDataUrl === 'string', 'Signature required', 400);
        booking!.contractSigned = true;
        booking!.contractSignatureDataUrl = body.signatureDataUrl;
        pushHistory(state, `${bookingId} contract signed`, actorOf(user));
        mutatedState = true;
        break;
      }
      case 'inspection.create': {
        requireStaff(user);
        const data = obj(body.payload ?? body);
        const bookingId = String(data.bookingId ?? '');
        const booking = state.bookings.find((b) => b.id === bookingId);
        check(booking, 'Booking not found', 404);
        const stage = data.stage === 'Return' ? 'Return' : 'Pickup';
        const record: InspectionRecord = {
          id: 'ins-' + Date.now(),
          bookingId,
          vehicleId: String(data.vehicleId ?? booking!.vehicleId),
          inspectorName: String(data.inspectorName ?? user.name),
          completedAt: nowIso(),
          mileage: Number(data.mileage) || 0,
          fuelLevel: Number(data.fuelLevel) || 0,
          condition:
            data.condition === 'Damage' || data.condition === 'Minor Issue' ? data.condition : 'Good',
          notes: String(data.notes ?? ''),
          photos: Array.isArray(data.photos) ? data.photos.filter((x: unknown) => typeof x === 'string') : [],
          stage,
        };
        state.inspections.unshift(record);
        state.bookings = state.bookings.map((b) =>
          b.id === bookingId
            ? {
                ...b,
                inspectionStatus: 'Completed',
                inspectionCondition: record.condition,
                status: stage === 'Return' ? 'Completed' : b.status === 'Confirmed' ? 'Active' : b.status,
              }
            : b,
        );
        state.vehicles = state.vehicles.map((v) =>
          v.id === record.vehicleId
            ? {
                ...v,
                mileage: Math.max(v.mileage, record.mileage),
                status: record.condition === 'Damage' ? 'Maintenance' : v.status,
              }
            : v,
        );
        state.notifications.unshift({
          id: 'ntf-ins-' + Date.now(),
          title: `Inspection Completed · ${bookingId}`,
          detail: `Condition: ${record.condition} · ${record.mileage.toLocaleString()} mi · Fuel ${record.fuelLevel}%.`,
          timestamp: 'Just now',
          read: false,
          role: 'all',
        });
        pushHistory(
          state,
          `${bookingId} · ${stage} inspection · ${record.photos.length} photos`,
          actorOf(user),
        );
        mutatedState = true;
        result = { id: record.id };
        break;
      }
      case 'payment.record': {
        requireStaff(user);
        const bookingId = String(body.bookingId ?? '');
        const entry = obj(body.entry);
        const booking = state.bookings.find((b) => b.id === bookingId);
        check(booking, 'Booking not found', 404);
        let next: Booking;
        try {
          next = post(booking!, entry as any);
        } catch (error) {
          throw new Rejected((error as Error).message || 'Invalid payment entry', 409);
        }
        state.bookings = state.bookings.map((b) => (b.id === bookingId ? next : b));
        pushHistory(
          state,
          `${bookingId} · ${entry.kind} $${Number(entry.amount).toFixed(2)} · ${entry.reference}`,
          actorOf(user),
        );
        mutatedState = true;
        break;
      }
      case 'ops.record': {
        requireStaff(user);
        const description = String(body.description ?? '').slice(0, 500);
        const patch = body.patch && typeof body.patch === 'object' ? body.patch : {};
        for (const key of ['rules', 'coupons', 'tasks'] as const) {
          if (key in patch) {
            check(Array.isArray(patch[key]), `Invalid ${key}`, 400);
            (state as any)[key] = patch[key];
          }
        }
        if (description) pushHistory(state, description, actorOf(user));
        mutatedState = true;
        break;
      }
      case 'customers.import': {
        requireStaff(user);
        const incoming = Array.isArray(body.customers) ? body.customers : [];
        let added = 0;
        for (const raw of incoming) {
          if (!raw || typeof raw !== 'object') continue;
          const c = raw as CustomerRecord;
          if (
            typeof c.name !== 'string' ||
            typeof c.email !== 'string' ||
            state.customers.some((x) => x.email.toLowerCase() === c.email.toLowerCase())
          ) {
            continue;
          }
          state.customers.push({
            id: typeof c.id === 'string' && c.id ? c.id : crypto.randomUUID(),
            name: c.name,
            email: c.email,
            phone: String(c.phone ?? ''),
            totalRentals: Number(c.totalRentals) || 0,
            lifetimeSpend: Number(c.lifetimeSpend) || 0,
            verified: Boolean(c.verified),
            joinedDate: c.joinedDate || nowIso().slice(0, 10),
            status: c.status === 'Flagged' ? 'Flagged' : 'Active',
          });
          added++;
        }
        if (added) pushHistory(state, `Imported ${added} customers`, actorOf(user));
        mutatedState = true;
        result = { added };
        break;
      }
      case 'staff.add': {
        requireStaff(user);
        const raw = obj(body.member);
        check(typeof raw.email === 'string' && raw.email, 'Staff email required', 400);
        if (!state.staffMembers.some((x) => x.email.toLowerCase() === raw.email.toLowerCase())) {
          state.staffMembers.push({
            id: String(raw.id ?? crypto.randomUUID()),
            name: String(raw.name ?? raw.email),
            email: raw.email,
            department: (['Operations', 'Fleet Care', 'Dispatch', 'Management'].includes(raw.department)
              ? raw.department
              : 'Operations') as StaffMember['department'],
            roleTitle: String(raw.roleTitle ?? 'Staff'),
            activeTasks: Number(raw.activeTasks) || 0,
            status: raw.status === 'On Duty' ? 'On Duty' : 'Off Duty',
            permissions: Array.isArray(raw.permissions) ? raw.permissions.map(String) : [],
          });
          pushHistory(state, `Added staff ${raw.name ?? raw.email}`, actorOf(user));
          mutatedState = true;
        }
        break;
      }
      case 'cms.save': {
        requireAdmin(user);
        const data = obj(body.data);
        check(
          data.brand && data.hero && data.fleet && Array.isArray(data.fleet.vehicles),
          'Invalid CMS data',
          400,
        );
        const wasPublished = state.publishedAt;
        state.data = JSON.parse(JSON.stringify(data)) as CmsData;
        state.publishedAt =
          typeof body.publishedAt === 'string' && body.publishedAt ? body.publishedAt : null;
        if (state.publishedAt && state.publishedAt !== wasPublished) {
          pushHistory(state, 'Published website', actorOf(user));
        }
        mutatedState = true;
        break;
      }
      default:
        throw new Rejected('Unknown action: ' + action, 400);
    }

    if (mutatedState) {
      writeState(db, state, user.id, action);
    }
    return { result, ...getWorkspace(user) };
  } catch (error) {
    if (error instanceof z.ZodError) {
      throw new Rejected(error.issues[0]?.message ?? 'Invalid request', 400);
    }
    throw error;
  }
}
