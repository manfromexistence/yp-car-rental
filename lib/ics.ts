import type { Booking } from './types';

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

function toIcsDateTime(dateStr: string, hour = 10, minute = 0): string {
  const clean = dateStr.replace(/-/g, '');
  const hh = String(hour).padStart(2, '0');
  const mm = String(minute).padStart(2, '0');
  return `${clean}T${hh}${mm}00`;
}

export function generateBookingIcs(booking: Booking): string {
  const dtStart = toIcsDateTime(booking.pickupDate, 10, 0);
  const dtEnd = toIcsDateTime(booking.returnDate, 10, 0);
  const uid = `${booking.id.replace('#', '')}@ypautorental.com`;
  const summary = escapeIcsText(`YP Auto Rental Pickup — ${booking.vehicleName} (${booking.id})`);
  const description = escapeIcsText(
    `Reservation ${booking.id}\nVehicle: ${booking.vehicleName}\nPickup: ${booking.pickupLocation} at ${booking.pickupTime}\nReturn: ${booking.returnLocation} at ${booking.returnTime}\nTotal: $${booking.totalAmount.toFixed(2)}`
  );
  const location = escapeIcsText(booking.pickupLocation);

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//YP Auto Rental//Unified Platform//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${toIcsDateTime('2026-12-25', 12, 0)}Z`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:${summary}`,
    `DESCRIPTION:${description}`,
    `LOCATION:${location}`,
    'STATUS:CONFIRMED',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

export function downloadBookingIcs(booking: Booking): void {
  const content = generateBookingIcs(booking);
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `YP-Auto-Rental-${booking.id.replace('#', '')}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
