import { create } from 'zustand';

import type { RateRule, Coupon, Entry } from '@/lib/operations';
import { post } from '@/lib/operations';
import { emitAction } from './action-bus';
import { useAppStore } from './useAppStore';
import { useCmsStore } from './cms-store';
export type Task = {
  starred?: boolean;
  id: string;
  module: string;
  title: string;
  status: string;
  at: string;
  fields: Record<string, string>;
};
export type Data = {
  rules: RateRule[];
  coupons: Coupon[];
  tasks: Task[];
  history: { at: string; description: string; actor: string }[];
};
export const useOps = create<Data>()(
  () => ({rules:[],coupons:[],tasks:[],history:[]})
);
function localActor() {
  return (
    typeof window !== 'undefined' && window.location.pathname.startsWith('/admin')
      ? 'admin'
      : typeof window !== 'undefined' && window.location.pathname.startsWith('/staff')
        ? (useOps.getState().tasks.find((t) => t.module === 'My account')?.title ?? 'staff')
        : 'customer'
  );
}
export function record(description: string, patch: Partial<Data> = {}) {
  const actor = localActor();
  useOps.setState((s) => ({
    ...patch,
    history: [{ description, at: new Date().toISOString(), actor }, ...s.history],
  }));
  emitAction({
    action: 'ops.record',
    payload: { description, patch },
  });
}
export function payment(id: string, entry: Entry) {
  const { bookings } = useAppStore.getState();
  const b = bookings.find((x) => x.id === id);
  if (!b) throw Error('Booking not found.');
  if (bookings.some((x) => x.payments?.some((e) => e.reference === entry.reference)))
    throw Error('Reference already recorded.');
  const next = post(b, entry);
  useAppStore.setState({ bookings: bookings.map((x) => (x.id === id ? next : x)) });
  const description = id + ' · ' + entry.kind + ' $' + entry.amount.toFixed(2) + ' · ' + entry.reference;
  useOps.setState((s) => ({
    history: [{ description, at: new Date().toISOString(), actor: localActor() }, ...s.history],
  }));
  emitAction({
    action: 'payment.record',
    payload: { bookingId: id, entry },
  });
}
export function maintenance(vehicle: string, active: boolean) {
  const value = active ? 'Maintenance' : 'Available';
  const store = useAppStore.getState(),
    car = store.vehicles.find((v) => v.id === vehicle);
  if (car) store.saveVehicle({ ...car, status: value });
  useCmsStore.getState().updateListItem('fleet', vehicle, { status: value });
}
export function task(
  module: string,
  title: string,
  status: string,
  fields: Record<string, string> = {},
): Task {
  return { id: crypto.randomUUID(), module, title, status, at: new Date().toISOString(), fields };
}
export function saveTask(item: Task) {
  const all = useOps.getState().tasks,
    previous = all.find((t) => t.id === item.id);
  const tasks = [item, ...all.filter((t) => t.id !== item.id)];
  record([item.module, item.title, previous?.status, item.status].filter(Boolean).join(' · '), { tasks });
  if (
    item.module === 'Maintenance' &&
    (item.status === 'In progress' || previous?.status === 'In progress')
  ) {
    maintenance(
      item.fields.Vehicle,
      tasks.some(
        (t) =>
          t.module === 'Maintenance' &&
          t.fields.Vehicle === item.fields.Vehicle &&
          t.status === 'In progress',
      ),
    );
  }
}
export function queueEvent(event: string, booking: string) {
  for (const rule of useOps
    .getState()
    .tasks.filter(
      (t) => t.module === 'Automations' && t.status === 'Enabled' && t.fields.Event === event,
    )) {
    saveTask(
      task('Communications', rule.title.replaceAll('{booking}', booking), 'Scheduled', {
        Channel: rule.fields.Channel,
        Recipient: booking,
        Due: new Date().toISOString().slice(0, 10),
      }),
    );
  }
}
