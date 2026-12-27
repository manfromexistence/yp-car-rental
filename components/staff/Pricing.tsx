'use client';
import { useState } from 'react';
import { record, useOps } from '@/store/operations';
import { useCmsStore } from '@/store/cms-store';
import { shift, type RateRule } from '@/lib/operations';
export function Pricing({ today }: { today: string }) {
  const fleet = useCmsStore((s) => s.data.fleet.vehicles);
  const { rules, coupons } = useOps();
  const [error, setError] = useState('');
  const [copy, setCopy] = useState<RateRule>();
  return (
    <>
      <h2 className="font-bold">Seasonal pricing</h2>
      <p>
        Select vehicles and an inclusive date range. The newest matching rule takes priority. Percentages
        apply to the base rate. Blocks apply to every rate.
      </p>
      <form
        key={copy?.id ?? 'new'}
        className="grid gap-3 sm:grid-cols-2 [&_label]:grid [&_label]:gap-1"
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          const ids = f.getAll('vehicle').map(String),
            from = String(f.get('from')),
            to = String(f.get('to')),
            kind = f.get('kind') as RateRule['kind'],
            amount = Number(f.get('amount'));
          if (
            !ids.length ||
            to < from ||
            (kind === 'Fixed' && amount <= 0) ||
            (kind === 'Percent' && amount <= -100)
          )
            return setError('Choose vehicles, valid dates and a positive resulting rate.');
          const batch: RateRule[] = ids.map((vehicle) => ({
            id: crypto.randomUUID(),
            vehicle,
            from,
            to,
            kind,
            amount,
            minimum: Number(f.get('minimum')),
            name: String(f.get('name')),
            unit: f.get('unit') as RateRule['unit'],
            weekdays: f.getAll('days').map(Number),
          }));
          record(
            'Pricing · ' + batch[0].name + ' · ' + from + ' – ' + to + ' · ' + ids.length + ' vehicles',
            { rules: [...batch, ...rules] },
          );
          setError('Rates updated');
          setCopy(undefined);
        }}
      >
        <label>
          Season name
          <input required name="name" defaultValue={copy?.name} />
        </label>
        <label>
          Vehicles
          <select multiple required name="vehicle" defaultValue={copy ? [copy.vehicle] : [fleet[0]?.id]}>
            {fleet.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name} · {v.plate}
              </option>
            ))}
          </select>
        </label>
        <label>
          From
          <input type="date" name="from" required defaultValue={copy ? shift(copy.to, 1) : today} />
        </label>
        <label>
          Through
          <input
            name="to"
            type="date"
            required
            defaultValue={
              copy
                ? shift(copy.to, 1 + Math.round((Date.parse(copy.to) - Date.parse(copy.from)) / 86400000))
                : today
            }
          />
        </label>
        <label>
          Rental rate
          <select name="unit" defaultValue={copy?.unit}>
            {['Daily', 'Weekly', 'Monthly', 'Hourly'].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
        <label>
          Change
          <select name="kind" defaultValue={copy?.kind}>
            {['Fixed', 'Percent', 'Blocked', 'Reset'].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
        <label>
          Price or percent
          <input name="amount" type="number" step=".01" defaultValue={copy?.amount ?? 0} />
        </label>
        <label>
          Minimum days
          <input name="minimum" type="number" required min="1" defaultValue={copy?.minimum ?? 1} />
        </label>
        <div className="col-span-full flex flex-wrap gap-3">
          All days unless selected{' '}
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day, i) => (
            <label className="!flex" key={day}>
              <input name="days" type="checkbox" value={i} defaultChecked={copy?.weekdays.includes(i)} />
              {day}
            </label>
          ))}
        </div>
        <button>{copy ? 'Save copy' : 'Apply rates'}</button>
      </form>
      <p role="status">{error}</p>
      {rules.map((r) => (
        <div className="flex flex-wrap items-center gap-2 border-t pt-3" key={r.id}>
          <strong>
            {r.name} · {fleet.find((v) => v.id === r.vehicle)?.name}
          </strong>
          {r.from} – {r.to} · {r.unit} · {r.kind} {r.amount} · {r.minimum}+ days
          <button onClick={() => setCopy(r)}>Copy</button>
          <button
            onClick={() =>
              record('Removed rate · ' + r.name, { rules: rules.filter((x) => x.id !== r.id) })
            }
          >
            Remove
          </button>
        </div>
      ))}
      <h2 className="border-t pt-4 font-bold">Coupons</h2>
      <form
        className="flex flex-wrap gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget),
            code = String(f.get('code')).trim().toUpperCase(),
            amount = Number(f.get('amount')),
            percent = f.get('type') === 'Percent';
          if (!code || coupons.some((c) => c.code === code) || (percent && amount > 100))
            return setError('Check the coupon code and discount.');
          record('Created coupon ' + code, {
            coupons: [{ code, amount, percent, expires: String(f.get('expires')) }, ...coupons],
          });
          setError('Coupon created');
          e.currentTarget.reset();
        }}
      >
        <input required name="code" placeholder="Coupon code" />
        <select name="type" aria-label="Discount type">
          <option>Percent</option>
          <option>Fixed</option>
        </select>
        <input required name="amount" placeholder="Discount" type="number" step=".01" min=".01" />
        <input required type="date" min={today} name="expires" aria-label="Expires" />
        <button>Create coupon</button>
      </form>
      {coupons.map((c) => (
        <p key={c.code}>
          {c.code} · {c.amount}
          {c.percent ? '%' : ' USD'} · through {c.expires}{' '}
          <button
            onClick={() => record('Retired coupon ' + c.code, { coupons: coupons.filter((x) => x !== c) })}
          >
            Retire
          </button>
        </p>
      ))}
    </>
  );
}
