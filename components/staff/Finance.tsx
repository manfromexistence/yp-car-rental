'use client';
import { useState, useEffect } from 'react';
import { balance, type Entry } from '@/lib/operations';
import { payment } from '@/store/operations';
import { useAppStore } from '@/store/useAppStore';
import { formatCurrency as money } from '@/lib/utils';
import type { Invoice } from '@/lib/zoho';
export function Zoho() {
  const [fixture, setFixture] = useState(false),
    [page, setPage] = useState(1),
    [refresh, setRefresh] = useState(0);
  const [query, setQuery] = useState(''),
    [data, setData] = useState<{ mode: string; rows: Invoice[]; more: boolean; error?: string }>();
  const bookings = useAppStore((s) => s.bookings);
  const authed = useAppStore((s) => s.isAuthenticated);
  useEffect(() => {
    if (!authed) {
      setData({ mode: 'disconnected', rows: [], more: false });
      return;
    }
    const controller = new AbortController();
    setData(undefined);
    fetch('/api/zoho/?page=' + page + '&fixture=' + Number(fixture), {
      signal: controller.signal,
      cache: 'no-store',
    })
      .then((r) => r.json())
      .then((d) => {
        if (!controller.signal.aborted) setData(d);
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setData({ mode: 'error', error: 'Unable to reach Zoho.', rows: [], more: false });
      });
    return () => controller.abort();
  }, [fixture, page, refresh, authed]);
  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <strong>Zoho invoices</strong>
        <button
          onClick={() => {
            setFixture(!fixture);
            setPage(1);
          }}
        >
          {fixture ? 'Exit fixtures' : 'Load test fixtures'}
        </button>
        <button onClick={() => setRefresh(refresh + 1)}>Refresh</button>
      </div>
      {!data
        ? 'Connecting…'
        : data.error ||
          (data.mode === 'disconnected' ? (
            'Zoho disconnected. Configure Clerk and the server credentials to view live invoices.'
          ) : (
            <>
              <p>{fixture ? 'Test fixtures · No external connection' : 'Live · Read only'}</p>
              <input
                type="search"
                placeholder="Invoice, booking or status"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              {data.rows
                .filter((i) =>
                  [i.invoice_number, i.reference_number, i.status]
                    .join(' ')
                    .toLowerCase()
                    .includes(query.toLowerCase()),
                )
                .map((i) => {
                  const b = bookings.find((b) => b.id === i.reference_number);
                  const delta = b ? balance(b).due - i.balance : 0;
                  return (
                    <article className="border-t py-3" key={i.invoice_id}>
                      <strong>
                        {i.invoice_number} · {i.reference_number}
                      </strong>
                      <p>
                        {i.date} · {i.status} · {i.currency_code} {i.balance.toFixed(2)} due of{' '}
                        {i.total.toFixed(2)}
                      </p>
                      {!b
                        ? 'No matching booking'
                        : i.currency_code !== 'USD'
                          ? 'Currency mismatch'
                          : b.totalAmount !== i.total
                            ? 'Invoice total mismatch'
                            : Math.abs(delta) < 0.005
                              ? 'Reconciled'
                              : 'Balance difference ' + money(delta)}
                    </article>
                  );
                })}
              <button disabled={page === 1} onClick={() => setPage(page - 1)}>
                Previous
              </button>{' '}
              {page}{' '}
              <button disabled={!data.more} onClick={() => setPage(page + 1)}>
                Next
              </button>
            </>
          ))}
    </section>
  );
}
export function Finance() {
  const bookings = useAppStore((s) => s.bookings);
  const [id, setId] = useState(''),
    [notice, setNotice] = useState('');
  const b = bookings.find((b) => b.id === id) ?? bookings[0];
  if (!b) return <p>No reservations.</p>;
  const { paid, due, held, status, pending } = balance(b);
  function submit(kind: Entry['kind'], amount: number, reference: string, method: string, source?: string) {
    try {
      payment(b.id, {
        id: crypto.randomUUID(),
        at: new Date().toISOString(),
        kind,
        amount,
        reference: reference.trim(),
        method,
        source,
      });
      setNotice('Recorded ' + reference);
      return true;
    } catch (e) {
      setNotice((e as Error).message);
      return false;
    }
  }
  return (
    <section className="space-y-4">
      <select
        aria-label="Payment booking"
        value={b.id}
        onChange={(e) => {
          setId(e.target.value);
          setNotice('');
        }}
      >
        {bookings.map((b) => (
          <option key={b.id} value={b.id}>
            {b.id} · {b.customerName} · {b.vehicleName}
          </option>
        ))}
      </select>
      <div className="flex flex-wrap gap-4">
        <strong>{status}</strong>
        <span>Paid {money(paid)}</span>
        <span>
          {due < 0 ? 'Refund due' : 'Outstanding'} {money(Math.abs(due))}
        </span>
        <span>
          Deposit held {money(held)} / {money(b.securityDeposit ?? 0)}
        </span>
      </div>
      <form
        className="flex flex-wrap gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          if (
            submit(
              f.get('kind') as Entry['kind'],
              Number(f.get('amount')),
              String(f.get('reference')),
              String(f.get('method')),
            )
          )
            e.currentTarget.reset();
        }}
      >
        <select name="kind" aria-label="Entry type">
          {['Payment', 'Unverified', 'Refund', 'Deposit', 'Release'].map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
        <select name="method" aria-label="Payment method">
          <option>Cash</option>
          <option>Bank transfer</option>
          <option>Card terminal</option>
          <option>Zoho</option>
        </select>
        <input
          name="amount"
          required
          type="number"
          step=".01"
          min=".01"
          placeholder="Amount"
          aria-label="Amount"
        />
        <input name="reference" required placeholder="Unique reference" aria-label="Unique reference" />
        <button>Record transaction</button>
      </form>
      <p role="status">{notice}</p>
      <p>Record completed transactions here. This does not move money.</p>
      {[...(b.payments ?? [])].reverse().map((e) => (
        <div key={e.id} className="flex flex-wrap items-center gap-3 border-t py-2">
          <strong>
            {e.kind} · {money(e.amount)}
          </strong>
          {e.method} · {e.reference} · {new Date(e.at).toLocaleString()}
          {pending.includes(e) &&
            ['Verify', 'Reject'].map((label) => (
              <button
                key={label}
                onClick={() =>
                  submit(
                    label === 'Verify' ? 'Payment' : 'Rejected',
                    e.amount,
                    label + '-' + e.reference,
                    e.method,
                    e.id,
                  )
                }
              >
                {label}
              </button>
            ))}
        </div>
      ))}
    </section>
  );
}
export const controls =
  'min-w-0 [overflow-wrap:anywhere] [&_label]:min-w-0 [&_input]:min-w-0 [&_select]:min-w-0 space-y-4 rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-800 [&_input]:max-w-full [&_select]:max-w-full [&_input]:rounded-lg [&_select]:rounded-lg [&_input]:border [&_select]:border [&_input]:p-2 [&_select]:p-2 [&_button]:rounded-lg [&_button]:bg-slate-900 [&_button]:px-3 [&_button]:py-2 [&_button]:font-semibold [&_button]:text-white [&_button:disabled]:opacity-40';
