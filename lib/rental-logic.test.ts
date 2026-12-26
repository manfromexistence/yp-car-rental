import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateDaysBetween,
  calculateRentalPrice,
  computeAdminKpis,
  computeStaffKpis,
  filterAndSortVehicles,
  generateBookingId,
} from './rental-logic';
import { generateBookingIcs } from './ics';
import { SEED_ADD_ONS, SEED_BOOKINGS, SEED_VEHICLES } from './mock-data';
import type { Booking } from './types';

test('default 7-day Nissan Altima rental matches mockup total ($309.68 + $46.45 = $356.13)', () => {
  const days = calculateDaysBetween('2027-01-10', '2027-01-17');
  assert.equal(days, 7);

  const breakdown = calculateRentalPrice(309.68, days, [], SEED_ADD_ONS, 0.15);
  assert.equal(breakdown.baseAmount, 309.68);
  assert.equal(breakdown.addOnsAmount, 0);
  assert.equal(breakdown.taxAmount, 46.45);
  assert.equal(breakdown.totalAmount, 356.13);
});

test('selecting add-ons dynamically recalculates subtotal, tax, and total', () => {
  const breakdown = calculateRentalPrice(
    309.68,
    7,
    ['full_insurance', 'gps_nav'],
    SEED_ADD_ONS,
    0.15
  );
  assert.equal(breakdown.addOnsAmount, 68);
  assert.equal(breakdown.subtotal, 377.68);
  assert.equal(breakdown.taxAmount, 56.65);
  assert.equal(breakdown.totalAmount, 434.33);
});

test('KPIs increment dynamically when a new customer booking is added', () => {
  const initialStaff = computeStaffKpis(SEED_BOOKINGS, []);
  const initialAdmin = computeAdminKpis(SEED_BOOKINGS, SEED_VEHICLES);

  assert.equal(initialStaff.pickups, 8);
  assert.equal(initialStaff.returns, 6);
  assert.equal(initialStaff.pending, 3);
  assert.equal(initialStaff.activeRentals, 12);

  assert.equal(initialAdmin.totalRevenue, 24860);
  assert.equal(initialAdmin.totalBookings, 132);
  assert.equal(initialAdmin.activeRentals, 38);
  assert.equal(initialAdmin.availableVehicles, 24);

  const newBooking: Booking = {
    ...SEED_BOOKINGS[0],
    id: generateBookingId(SEED_BOOKINGS),
    vehicleId: 'veh-cherokee',
    vehicleName: 'Jeep Grand Cherokee',
    totalAmount: 516.35,
    status: 'Confirmed',
    inspectionStatus: 'Pending',
  };
  assert.equal(newBooking.id, '#YP-4279');

  const updatedStaff = computeStaffKpis([newBooking, ...SEED_BOOKINGS], []);
  const updatedAdmin = computeAdminKpis([newBooking, ...SEED_BOOKINGS], SEED_VEHICLES);

  assert.equal(updatedStaff.pickups, 9);
  assert.equal(updatedStaff.pending, 4);
  assert.equal(updatedStaff.activeRentals, 13);

  assert.equal(updatedAdmin.totalBookings, 133);
  assert.equal(updatedAdmin.activeRentals, 39);
  assert.equal(updatedAdmin.totalRevenue, 25376.35);
});

test('filterAndSortVehicles handles category, search, maxPrice, and sorting', () => {
  const suvs = filterAndSortVehicles(SEED_VEHICLES, {
    category: 'SUV',
    sortBy: 'price_asc',
  });
  assert.equal(suvs.length, 3);
  assert.equal(suvs[0].name, 'Hyundai Kona');
  assert.equal(suvs[2].name, 'BMW X5');

  const trucks = filterAndSortVehicles(SEED_VEHICLES, {
    category: 'Truck',
    sortBy: 'recommended',
  });
  assert.equal(trucks.length, 1);
  assert.equal(trucks[0].name, 'Ford F-150');

  const affordable = filterAndSortVehicles(SEED_VEHICLES, {
    category: 'All',
    maxWeeklyPrice: 330,
    sortBy: 'rating_desc',
  });
  assert.ok(affordable.every((v) => v.weeklyPrice <= 330));
  assert.ok(affordable.length >= 2);
});

test('generateBookingIcs produces valid iCalendar payload', () => {
  const ics = generateBookingIcs(SEED_BOOKINGS[0]);
  assert.ok(ics.includes('BEGIN:VCALENDAR'));
  assert.ok(ics.includes('BEGIN:VEVENT'));
  assert.ok(ics.includes('DTSTART:20270110T100000'));
  assert.ok(ics.includes('DTEND:20270117T100000'));
  assert.ok(ics.includes('#YP-4278'));
  assert.ok(ics.includes('Nissan Altima'));
  assert.ok(ics.includes('END:VCALENDAR'));
});
