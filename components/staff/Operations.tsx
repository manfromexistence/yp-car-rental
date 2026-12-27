'use client';

import { Finance, Zoho, controls } from './Finance';
import { Pricing } from './Pricing';
import { ImportRecords, Workflows, workflows } from './Workflows';
import { record, useOps } from '@/store/operations';
import { balance } from '@/lib/operations';
import { rateAt } from '@/lib/operations';
import { useState } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { useCmsStore } from '@/store/cms-store';
import { formatCurrency } from '@/lib/utils';

const sections = [
  'Booking calendar',
  'Pricing & availability',
  'Customers',
  'Contract schedules',
  'Operational reports',
  'Activity log',
  'Staff directory',
  'Seasonal pricing',
  'Payments',
  'Zoho invoices',
  ...workflows,
];
const field = 'max-w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm';
const panel = 'overflow-x-auto rounded-2xl border border-slate-200 bg-white p-4';

export function Operations({ today }: { today: string }) {
  const { rules, history } = useOps();
  const [section, setSection] = useState(sections[0]);
  const [date, setDate] = useState(today);
  const [filter, setFilter] = useState('');
  const [vehicleId, setVehicleId] = useState('');
  const bookings = useAppStore((s) => s.bookings);
  const customers = useAppStore((s) => s.customers);
  const staff = useAppStore((s) => s.staffMembers);
  const activity = useAppStore((s) => s.notifications);
  const fleet = useCmsStore((s) => s.data.fleet.vehicles);
  const update = useCmsStore((s) => s.updateListItem);
  const vehicle = fleet.find((v) => v.id === vehicleId) ?? fleet[0];
  const matches = (text: string) => text.toLowerCase().includes(filter.trim().toLowerCase());
  const week = Array.from({ length: 7 }, (_, i) => {
    const day = new Date((date || today) + 'T00:00:00Z');
    day.setUTCDate(day.getUTCDate() + i);
    return day.toISOString().slice(0, 10);
  });
  const active = bookings.filter((b) => !['Failed', 'Cancelled'].includes(b.status));
  return (
    <section className="min-w-0 space-y-4 text-sm text-slate-800">
      <div>
        <h1 className="text-xl font-bold">Rental Operations</h1>
        <p className="mt-1 text-sm text-slate-500">
          Pricing, coupons, blocked dates and inspections — manage every rental operation in one place.
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <select
          className={field}
          aria-label="Operations section"
          value={section}
          onChange={(e) => {
            setSection(e.target.value);
            setFilter('');
          }}
        >
          {sections.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
        {section === sections[0] && (
          <select
            aria-label="Calendar vehicle"
            value={vehicleId}
            onChange={(e) => setVehicleId(e.target.value)}
            className={field + ' max-w-full'}
          >
            <option value="">Entire fleet</option>
            {fleet.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name} · {v.plate}
              </option>
            ))}
          </select>
        )}
        {section === sections[0] && (
          <input
            className={field}
            type="date"
            aria-label="Week starting"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        )}
        {![sections[1], sections[7], sections[8], sections[9]].includes(section) && (
          <input
            type="search"
            className={field}
            placeholder="Filter records"
            aria-label="Filter records"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          />
        )}
      </div>
      {section === sections[2] && <ImportRecords />}
      {section === sections[5] &&
        history
          .filter((e) => matches(e.description + ' ' + e.actor))
          .map((e, i) => (
            <article key={i} className={panel}>
              <strong>{e.description}</strong>
              <p>
                {e.actor} · {new Date(e.at).toLocaleString()}
              </p>
            </article>
          ))}
      {section === sections[7] && (
        <div className={controls}>
          <Pricing today={today} />
        </div>
      )}
      {section === sections[8] && (
        <div className={controls}>
          <Finance />
        </div>
      )}
      {section === sections[9] && (
        <div className={controls}>
          <Zoho />
        </div>
      )}
      {workflows.includes(section) && (
        <div className={controls}>
          <Workflows key={section} module={section} filter={filter} today={today} />
        </div>
      )}
      {section === sections[0] && (
        <div className={panel}>
          <table className="w-full whitespace-nowrap text-left [&_td]:p-3 [&_th]:p-3">
            <thead>
              <tr>
                <th>Vehicle</th>
                {week.map((day) => (
                  <th key={day}>{day.slice(5)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {fleet
                .filter((v) => (!vehicleId || v.id === vehicleId) && matches(v.name + v.plate))
                .map((v) => (
                  <tr key={v.id} className="border-t">
                    <th>
                      {v.name} · {v.plate}
                    </th>
                    {week.map((day) => {
                      const booking = active.filter(
                        (b) =>
                          b.vehicleId === v.id &&
                          b.pickupDate <= day &&
                          (day < b.returnDate || (b.unit === 'Hourly' && day === b.pickupDate)),
                      );
                      return (
                        <td key={day} className={booking.length ? 'bg-blue-50 text-blue-800' : ''}>
                          {booking.length
                            ? booking.map((b) => b.id).join(', ')
                            : v.status === 'Maintenance'
                              ? v.status
                              : rateAt(rules, v.id, day, 'Daily', v.pricePerDay) === null
                                ? 'Blocked'
                                : formatCurrency(rateAt(rules, v.id, day, 'Daily', v.pricePerDay)!)}
                        </td>
                      );
                    })}
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}
      {section === sections[1] && vehicle && (
        <form
          key={vehicle.id}
          className={panel + ' grid max-w-lg gap-4'}
          onSubmit={(event) => {
            event.preventDefault();
            const values = new FormData(event.currentTarget);
            update('fleet', vehicle.id, {
              pricePerDay: Number(values.get('day')),
              weeklyPrice: Number(values.get('week')),
              hourlyPrice: Number(values.get('hour')),
              monthlyPrice: Number(values.get('month')),
              status: values.get('status'),
              securityDeposit: Number(values.get('deposit')),
              cancellation: values.get('policy'),
            });
            record('Rental terms · ' + vehicle.name);
            const app = useAppStore.getState(),
              car = app.vehicles.find((v) => v.id === vehicle.id);
            if (car)
              app.saveVehicle({
                ...car,
                weeklyPrice: Number(values.get('week')),
                status: values.get('status') as typeof car.status,
              });
            useAppStore.getState().showToast({ title: 'Rental terms saved', variant: 'success' });
          }}
        >
          <select
            className={field}
            aria-label="Vehicle"
            value={vehicle.id}
            onChange={(e) => setVehicleId(e.target.value)}
          >
            {fleet.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name} · {v.plate}
              </option>
            ))}
          </select>
          <label>
            Hourly rate ($){' '}
            <input
              className={field}
              name="hour"
              type="number"
              min="0"
              step="0.01"
              defaultValue={vehicle.hourlyPrice}
            />
          </label>
          <label>
            Monthly rate ($){' '}
            <input
              className={field}
              name="month"
              type="number"
              min="0"
              step="0.01"
              defaultValue={vehicle.monthlyPrice}
            />
          </label>
          <label>
            Daily rate ($){' '}
            <input
              className={field}
              name="day"
              required
              type="number"
              min="0.01"
              step="0.01"
              defaultValue={vehicle.pricePerDay}
            />
          </label>
          <label>
            Weekly rate ($){' '}
            <input
              className={field}
              name="week"
              required
              type="number"
              min="0.01"
              step="0.01"
              defaultValue={vehicle.weeklyPrice}
            />
          </label>
          <label>
            Security deposit ($){' '}
            <input
              className={field}
              name="deposit"
              required
              type="number"
              min="0"
              step="0.01"
              defaultValue={vehicle.securityDeposit ?? 0}
            />
          </label>
          <label>
            Cancellation policy{' '}
            <input className={field} name="policy" defaultValue={vehicle.cancellation} />
          </label>
          <label>
            Availability{' '}
            <select name="status" className={field} defaultValue={vehicle.status}>
              <option>Available</option>
              <option>Rented</option>
              <option>Maintenance</option>
            </select>
          </label>
          <button className="rounded-full bg-blue-700 p-3 font-bold text-white">Save rental terms</button>
        </form>
      )}
      {section === sections[2] &&
        customers
          .filter((c) => matches(c.name + c.email + c.phone))
          .map((c) => (
            <article className={panel} key={c.id}>
              <strong>
                {c.name} · {c.status}
              </strong>
              <p>
                {c.email} · {c.phone}
              </p>
              <p>
                {c.totalRentals} rentals · {formatCurrency(c.lifetimeSpend)} spent
              </p>
            </article>
          ))}
      {section === sections[3] &&
        active
          .filter((b) => matches(b.customerName + b.id + b.vehicleName))
          .sort((a, b) => a.pickupDate.localeCompare(b.pickupDate))
          .map((b) => (
            <article className={panel} key={b.id}>
              <strong>
                {b.pickupDate} · {b.id} · {b.customerName}
              </strong>
              <p>
                {b.vehicleName} · {b.contractSigned ? 'Signed' : 'Awaiting signature'}
              </p>
            </article>
          ))}
      {section === sections[4] &&
        Object.entries({
          'Pickups today': active.filter((b) => b.pickupDate === today).length,
          'Returns today': active.filter((b) => b.returnDate === today).length,
          'Overdue rentals': active.filter((b) => b.status === 'Active' && b.returnDate < today).length,
          'Under maintenance': fleet.filter((v) => v.status === 'Maintenance').length,
          'Pending inspections': active.filter((b) => b.inspectionStatus === 'Pending').length,
          'Awaiting signature': active.filter((b) => !b.contractSigned).length,
          'Upcoming bookings': active.filter((b) => b.pickupDate > today).length,
          'Current rentals': active.filter((b) => b.status === 'Active').length,
          'Fleet utilisation': fleet.length
            ? (
                (100 * new Set(active.filter((b) => b.status === 'Active').map((b) => b.vehicleId)).size) /
                fleet.length
              ).toFixed(1) + '%'
            : '—',
          'Net receipts': formatCurrency(bookings.reduce((sum, b) => sum + balance(b).paid, 0)),
          Outstanding: formatCurrency(bookings.reduce((sum, b) => sum + Math.max(0, balance(b).due), 0)),
          'Deposits held': formatCurrency(bookings.reduce((sum, b) => sum + balance(b).held, 0)),
          'Booking value': formatCurrency(active.reduce((sum, b) => sum + b.totalAmount, 0)),
        })
          .filter(([name]) => matches(name))
          .map(([name, value]) => (
            <div key={name} className={panel + ' flex justify-between'}>
              {name}
              <strong>{value}</strong>
            </div>
          ))}
      {section === sections[5] &&
        activity
          .filter((a) => matches(a.title + a.detail))
          .map((a) => (
            <article className={panel} key={a.id}>
              <strong>{a.title}</strong>
              <p>{a.detail}</p>
              <small>{a.timestamp}</small>
            </article>
          ))}
      {section === sections[6] &&
        staff
          .filter((s) => matches(s.name + s.email))
          .map((s) => (
            <article className={panel} key={s.id}>
              <strong>
                {s.name} · {s.roleTitle}
              </strong>
              <p>
                {s.email} · {s.status}
              </p>
            </article>
          ))}
    </section>
  );
}
