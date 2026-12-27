'use client';
import { useState } from 'react';
import { parse } from 'csv-parse/browser/esm/sync';
import { useAppStore } from '@/store/useAppStore';
import { useCmsStore } from '@/store/cms-store';
import { useOps, task, saveTask, record, type Task } from '@/store/operations';
import { downloadCsv } from '@/lib/utils';
import { emitAction } from '@/store/action-bus';
import type { Vehicle } from '@/lib/types';

const channels = ['Internal note', 'Staff chat', 'Customer portal', 'Email', 'SMS', 'WhatsApp'];
const types: Record<string, string[]> = {
  'Vehicle submissions': ['Draft', 'Pending review', 'Edit requested', 'Published', 'Rejected', 'Archived'],
  Maintenance: ['Upcoming', 'In progress', 'Completed', 'Cancelled'],
  'Staff applications': ['Pending', 'Approved', 'Rejected'],
  'Staff instructions': ['Pending', 'Read', 'In progress', 'Completed'],
  Communications: ['Draft', 'Scheduled', 'Unread', 'Pending reply', 'Requires action', 'Closed', 'Cancelled'],
  Templates: ['Active', 'Archived'],
  Automations: ['Enabled', 'Disabled'],
  'My account': ['Active'],
};
export const workflows = Object.keys(types);
const attributes: Record<string, string[]> = {
  'Vehicle submissions': [
    'Plate',
    'Year',
    'Category',
    'Seats',
    'Fuel',
    'Transmission',
    'Location',
    'Daily',
    'Weekly',
  ],
  Maintenance: ['Vehicle', 'Service', 'Due', 'Mileage', 'Cost', 'Next service'],
  'Staff applications': ['Email', 'Position', 'Department'],
  'Staff instructions': ['Recipient', 'Priority', 'Due'],
  Communications: ['Channel', 'Recipient', 'Due'],
  Templates: ['Channel'],
  Automations: ['Channel', 'Event'],
  'My account': ['Email', 'Phone'],
};
const titles: Record<string, string> = {
  'Vehicle submissions': 'Vehicle name',
  Maintenance: 'Description',
  'Staff applications': 'Full name',
  'Staff instructions': 'Instruction',
  Communications: 'Message',
  Templates: 'Template',
  Automations: 'Message with {booking}',
  'My account': 'Full name',
};
function validateVehicle(name: string, f: Record<string, string>) {
  if (
    !name.trim() ||
    !f.Plate?.trim() ||
    !f.Location ||
    !['SUV', 'Sedan', 'Truck', 'Luxury'].includes(f.Category) ||
    !['Auto', 'Manual'].includes(f.Transmission) ||
    !['Gas', 'Electric', 'Hybrid'].includes(f.Fuel) ||
    ![f.Year, f.Seats, f.Daily, f.Weekly].every((x) => Number.isFinite(+x) && +x > 0) ||
    +f.Year < 1900 ||
    +f.Year > 2100 ||
    !Number.isInteger(+f.Seats)
  )
    throw Error('Check vehicle fields, categories, rates and plate.');
}
function publish(item: Task) {
  const f = item.fields,
    store = useAppStore.getState(),
    cms = useCmsStore.getState();
  validateVehicle(item.title, f);
  if (store.vehicles.some((v) => v.plate.toLowerCase() === f.Plate.toLowerCase() && v.id !== item.id))
    throw Error('Plate already in use.');
  const previous = store.vehicles.find((v) => v.id === item.id);
  const v: Vehicle = {
    id: item.id,
    name: item.title,
    subtitle: f.Location,
    plate: f.Plate,
    year: +f.Year,
    category: f.Category as Vehicle['category'],
    seats: +f.Seats,
    fuel: f.Fuel as Vehicle['fuel'],
    transmission: f.Transmission as Vehicle['transmission'],
    weeklyPrice: +f.Weekly,
    location: f.Location,
    status: 'Available',
    rating: 0,
    reviews: 0,
    mpg: 0,
    imageUrl: '/images/splash-hero.jpg',
    gallery: [],
    vin: '',
    mileage: 0,
    gps: { lat: 0, lng: 0, speedMph: 0, lastPing: 'Not connected', heading: '', address: f.Location },
    documents: { registrationExpiry: '', insuranceExpiry: '', lastServiceDate: '' },
    features: [],
  };
  store.saveVehicle(previous ? { ...previous, status: 'Available' } : v);
  const listing = {
    id: v.id,
    name: v.name,
    subtitle: v.subtitle,
    year: v.year,
    category: v.category,
    pricePerDay: +f.Daily,
    weeklyPrice: v.weeklyPrice,
    seats: v.seats,
    fuel: v.fuel,
    transmission: v.transmission,
    image: v.imageUrl,
    plate: v.plate,
    visible: true,
    status: 'Available',
    rating: 0,
    reviews: 0,
    mpg: 0,
  };
  if (cms.data.fleet.vehicles.some((x) => x.id === v.id)) cms.updateListItem('fleet', v.id, listing);
  else cms.addListItem('fleet', listing);
}
function change(item: Task, status: string) {
  const app = useAppStore.getState();
  if (item.module === 'Vehicle submissions') {
    if (status === 'Published') publish(item);
    else if (item.status === 'Published') {
      useCmsStore.getState().updateListItem('fleet', item.id, { visible: false });
      app.deleteVehicle(item.id);
    }
  }
  if (item.module === 'Staff applications' && status === 'Approved') {
    if (app.staffMembers.some((x) => x.email.toLowerCase() === item.fields.Email.toLowerCase()))
      throw Error('Email already listed.');
    const member = {
      id: item.id,
      name: item.title,
      email: item.fields.Email,
      department: item.fields.Department as 'Operations',
      roleTitle: item.fields.Position,
      activeTasks: 0,
      status: 'Off Duty' as const,
      permissions: [] as string[],
    };
    useAppStore.setState({
      staffMembers: [...app.staffMembers, member],
    });
    emitAction({ action: 'staff.add', payload: { member } });
  }
  saveTask({ ...item, status });
}
export function ImportRecords({ vehicles = false }: { vehicles?: boolean }) {
  const [result, setResult] = useState('');
  const columns = vehicles ? ['Name', ...attributes['Vehicle submissions']] : ['Name', 'Email', 'Phone'];
  async function upload(file: File) {
    try {
      if (file.size > 250000) throw Error('Use a CSV smaller than 250 KB.');
      const rows: Record<string, string>[] = parse(await file.text(), {
        columns: true,
        bom: true,
        trim: true,
        skip_empty_lines: true,
      });
      if (!rows.length || rows.some((row) => columns.some((c) => !row[c]?.trim())))
        throw Error('Check the headers and fill every column.');
      const app = useAppStore.getState(),
        ops = useOps.getState();
      const keys = new Set(
        (vehicles
          ? [
              ...app.vehicles.map((v) => v.plate),
              ...ops.tasks.filter((t) => t.module === 'Vehicle submissions').map((t) => t.fields.Plate),
            ]
          : app.customers.map((c) => c.email)
        ).map((x) => x.toLowerCase()),
      );
      for (const row of rows) {
        if (vehicles) validateVehicle(row.Name, row);
        else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(row.Email)) throw Error('Invalid customer email.');
        const key = (vehicles ? row.Plate : row.Email).toLowerCase();
        if (keys.has(key)) throw Error('Duplicate ' + key + '. No rows imported.');
        keys.add(key);
      }
      if (vehicles)
        record('Imported ' + rows.length + ' drafts', {
          tasks: [
            ...rows.map((r) =>
              task(
                'Vehicle submissions',
                r.Name,
                'Draft',
                Object.fromEntries(attributes['Vehicle submissions'].map((k) => [k, r[k]])),
              ),
            ),
            ...ops.tasks,
          ],
        });
      else {
        const nextCustomers = [
          ...app.customers,
          ...rows.map((r) => ({
            id: crypto.randomUUID(),
            name: r.Name,
            email: r.Email,
            phone: r.Phone,
            totalRentals: 0,
            lifetimeSpend: 0,
            verified: false,
            joinedDate: new Date().toISOString().slice(0, 10),
            status: 'Active' as const,
          })),
        ];
        useAppStore.setState({ customers: nextCustomers });
        emitAction({
          action: 'customers.import',
          payload: { customers: nextCustomers.slice(app.customers.length) },
        });
        record('Imported ' + rows.length + ' customers');
      }
      setResult(rows.length + ' imported');
    } catch (e) {
      setResult((e as Error).message);
    }
  }
  return (
    <details>
      <summary className="cursor-pointer font-semibold">
        Import {vehicles ? 'vehicles' : 'customers'} from CSV
      </summary>
      <p>{columns.join(',')}</p>
      <input
        type="file"
        accept=".csv"
        aria-label="CSV file"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void upload(f);
          e.target.value = '';
        }}
      />
      <p role="status">{result}</p>
    </details>
  );
}
export function Workflows({ module, filter, today }: { module: string; filter: string; today: string }) {
  const tasks = useOps((s) => s.tasks),
    fleet = useAppStore((s) => s.vehicles),
    staff = useAppStore((s) => s.staffMembers);
  const [error, setError] = useState(''),
    [draft, setDraft] = useState<Task>(),
    [status, setStatus] = useState(''),
    [message, setMessage] = useState('');
  const chat = useAppStore((s) => s.chatMessages);
  const [channel, setChannel] = useState('');
  const [starred, setStarred] = useState(false);
  const [priority, setPriority] = useState('');
  const [recipient, setRecipient] = useState('');
  const [due, setDue] = useState('');
  const rows = tasks.filter((t) => t.module === module);
  const vehicles = module === 'Vehicle submissions',
    account = module === 'My account';
  const fields = attributes[module],
    states = types[module];
  const options: Record<string, string[]> = {
    Category: ['SUV', 'Sedan', 'Truck', 'Luxury'],
    Transmission: ['Auto', 'Manual'],
    Fuel: ['Gas', 'Electric', 'Hybrid'],
    Priority: ['Normal', 'Important', 'Urgent'],
    Department: ['Operations', 'Fleet Care', 'Dispatch', 'Management'],
    Channel: channels,
    Event: ['New booking', 'Confirmed', 'Active', 'Completed', 'Cancelled'],
    Service: [
      'Oil change',
      'Brake service',
      'Tire service',
      'General repair',
      'Accident repair',
      'Inspection',
      'Battery',
      'Air filter',
      'Transmission',
      'Wiper blades',
    ],
  };
  if (module === 'Staff instructions')
    options.Recipient = ['All staff', ...staff.map((s) => s.name), ...options.Department];
  const current = draft ?? (account ? rows[0] : undefined);
  const run = (cb: () => void) => {
    try {
      setError('');
      cb();
    } catch (e) {
      setError((e as Error).message);
    }
  };
  const edit = (item: Task) => {
    setDraft(item);
    setMessage(item.title);
  };
  return (
    <>
      <h2 className="text-lg font-bold">{module}</h2>
      {vehicles && (
        <>
          <ImportRecords vehicles />
          <button
            onClick={() =>
              downloadCsv(
                'submissions.csv',
                ['Name', ...fields],
                rows.map((r) =>
                  [r.title, ...fields.map((f) => r.fields[f])].map((x) => (/^[=+@-]/.test(x) ? "'" + x : x)),
                ),
              )
            }
          >
            Export submissions
          </button>
        </>
      )}
      {module === 'Communications' && (
        <>
          <p>Local outbox. External channels are prepared for review. Nothing is sent automatically.</p>
          <select aria-label="Use template" onChange={(e) => setMessage(e.target.value)}>
            <option value="">Use a template</option>
            {tasks
              .filter((t) => t.module === 'Templates' && t.status === 'Active')
              .map((t) => (
                <option key={t.id}>{t.title}</option>
              ))}
          </select>
        </>
      )}
      {module === 'Staff applications' && (
        <p>Approval adds a staff directory entry. Access roles are managed separately in Clerk.</p>
      )}
      {module === 'Communications' && (
        <>
          <details>
            <summary className="cursor-pointer">Customer portal conversation</summary>
            {chat.map((m) => (
              <p className="border-t py-2" key={m.id}>
                <strong>
                  {m.senderName} · {m.timestamp}
                </strong>{' '}
                {m.text}
              </p>
            ))}
            <form
              className="flex flex-wrap gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                const f = new FormData(e.currentTarget);
                const body = String(f.get('reply')).trim();
                if (!body) return;
                const senderName = tasks.find((t) => t.module === 'My account')?.title ?? 'Rental support';
                useAppStore.setState((s) => ({
                  chatMessages: [
                    ...s.chatMessages,
                    {
                      id: crypto.randomUUID(),
                      sender: 'support',
                      customerId: String(f.get('customer')),
                      senderName,
                      text: body,
                      timestamp: new Date().toLocaleTimeString(),
                    },
                  ],
                }));
                emitAction({
                  action: 'chat.reply',
                  payload: { text: body, customerId: String(f.get('customer')) },
                });
                record('Replied in customer portal');
                e.currentTarget.reset();
              }}
            >
              <select name="customer" required aria-label="Reply to customer">
                <option value="">Choose customer</option>
                {[
                  ...new Map(
                    chat.filter((m) => m.sender === 'user').map((m) => [m.customerId, m.senderName]),
                  ).entries(),
                ].map(([id, name]) => (
                  <option key={id} value={id}>
                    {name} · {id}
                  </option>
                ))}
              </select>
              <input name="reply" required placeholder="Reply to customer" />
              <button>Send reply</button>
            </form>
          </details>
          <details>
            <summary>Channel connections</summary>
            <p>
              Staff chat, internal notes and customer replies are saved in the shared workspace. Email, SMS and
              WhatsApp are disconnected. Scheduled drafts stay in the outbox.
            </p>
          </details>
        </>
      )}
      <form
        key={current?.id ?? 'new'}
        className="grid gap-3 sm:grid-cols-2 [&_label]:grid [&_label]:gap-1"
        onSubmit={(e) => {
          e.preventDefault();
          const form = e.currentTarget,
            f = new FormData(form);
          run(() => {
            const values = Object.fromEntries(fields.map((k) => [k, String(f.get(k) ?? '').trim()]));
            const title = String(f.get('title')).trim();
            if (!title) throw Error('Enter a title or message.');
            if (vehicles) validateVehicle(title, values);
            const next = current
              ? { ...current, title, fields: values }
              : task(module, title, states[0], values);
            if (next.module === 'Communications' && next.fields.Channel === 'Internal note')
              next.status = 'Closed';
            saveTask(next);
            if (!account) form.reset();
            setDraft(undefined);
            setMessage('');
            setError('Saved');
          });
        }}
      >
        <label className="col-span-full">
          {titles[module]}
          <input
            name="title"
            required
            value={message || (!draft && account ? (current?.title ?? '') : '')}
            onChange={(e) => setMessage(e.target.value)}
          />
        </label>
        {fields.map((name) => (
          <label key={name}>
            {name}
            {name === 'Vehicle' ? (
              <select required name={name} defaultValue={current?.fields[name]}>
                {fleet.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name} · {v.plate}
                  </option>
                ))}
              </select>
            ) : options[name] ? (
              <select required name={name} defaultValue={current?.fields[name]}>
                {options[name].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            ) : (
              <input
                name={name}
                required={name !== 'Next service' && !(name === 'Due' && module === 'Communications')}
                defaultValue={current?.fields[name]}
                type={
                  ['Due', 'Next service'].includes(name)
                    ? 'date'
                    : name === 'Email'
                      ? 'email'
                      : ['Year', 'Seats', 'Daily', 'Weekly', 'Mileage', 'Cost'].includes(name)
                        ? 'number'
                        : 'text'
                }
                min="0"
                step={['Daily', 'Weekly', 'Cost'].includes(name) ? '.01' : '1'}
              />
            )}
          </label>
        ))}
        <button>{current ? 'Save changes' : 'Create record'}</button>
      </form>
      <p role="status">{error}</p>
      {module === 'Communications' && (
        <div className="flex flex-wrap items-center gap-2">
          <select aria-label="Channel filter" value={channel} onChange={(e) => setChannel(e.target.value)}>
            <option value="">All channels</option>
            {channels.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <label>
            <input type="checkbox" checked={starred} onChange={(e) => setStarred(e.target.checked)} /> Starred
            only
          </label>
        </div>
      )}
      {module === 'Staff instructions' && (
        <div className="flex flex-wrap gap-2">
          <select aria-label="Priority filter" value={priority} onChange={(e) => setPriority(e.target.value)}>
            <option value="">All priorities</option>
            {options.Priority.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
          <select
            aria-label="Recipient filter"
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
          >
            <option value="">All recipients</option>
            {options.Recipient.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
          <label>
            Due date <input type="date" value={due} onChange={(e) => setDue(e.target.value)} />
          </label>
        </div>
      )}
      <select aria-label="Record status" value={status} onChange={(e) => setStatus(e.target.value)}>
        <option value="">All statuses</option>
        {[...states, 'Overdue'].map((x) => (
          <option key={x}>{x}</option>
        ))}
      </select>
      {rows
        .filter((t) =>
          [t.title, ...Object.values(t.fields)].join(' ').toLowerCase().includes(filter.toLowerCase()),
        )
        .map((t) => {
          if (
            (channel && t.fields.Channel !== channel) ||
            (starred && !t.starred) ||
            (priority && t.fields.Priority !== priority) ||
            (recipient && t.fields.Recipient !== recipient) ||
            (due && t.fields.Due !== due)
          )
            return null;
          const overdue =
            t.fields.Due && t.fields.Due < today && !['Completed', 'Closed', 'Cancelled'].includes(t.status);
          if (status && status !== t.status && !(status === 'Overdue' && overdue)) return null;
          const terminal = ['Trash', 'Approved', 'Completed', 'Archived', 'Cancelled', 'Closed'].includes(
            t.status,
          );
          return (
            <article className="space-y-2 border-t py-4" key={t.id}>
              <strong>{t.title}</strong>
              <p>
                {t.status}
                {overdue ? ' · Overdue' : ''} · {t.at.slice(0, 10)}
              </p>
              <p className="break-words text-slate-600">
                {Object.entries(t.fields)
                  .map(
                    ([k, v]) =>
                      k + ' · ' + (k === 'Vehicle' ? (fleet.find((x) => x.id === v)?.name ?? v) : v),
                  )
                  .join(' / ')}
              </p>
              <div className="flex flex-wrap gap-2">
                {!terminal && !account && !['Published', 'In progress'].includes(t.status) && (
                  <button onClick={() => edit(t)}>Edit</button>
                )}
                {module === 'Communications' && (
                  <button onClick={() => saveTask({ ...t, starred: !t.starred })}>
                    {t.starred ? 'Unstar' : 'Star'}
                  </button>
                )}
                {vehicles && t.status === 'Draft' && (
                  <button onClick={() => saveTask({ ...t, status: 'Trash' })}>Move to trash</button>
                )}
                {vehicles && t.status === 'Trash' && (
                  <button onClick={() => saveTask({ ...t, status: 'Draft' })}>Restore draft</button>
                )}
                {vehicles && (
                  <button onClick={() => edit(task(module, t.title, 'Draft', { ...t.fields, Plate: '' }))}>
                    Clone as draft
                  </button>
                )}
                {!terminal &&
                  states
                    .filter(
                      (x) => x !== t.status && !(vehicles && t.status === 'Published' && x !== 'Archived'),
                    )
                    .map((x) => (
                      <button key={x} onClick={() => run(() => change(t, x))}>
                        {x}
                      </button>
                    ))}
              </div>
            </article>
          );
        })}
    </>
  );
}
