import test from 'node:test';
import assert from 'node:assert/strict';
import { balance, post, quote, rateAt, type RateRule, type Entry } from './operations';
import { SEED_BOOKINGS } from './mock-data';
import { hasReservation } from './rental-logic';
import { fixtures, invoices } from './zoho';

const rule: RateRule = {
  id: '1',
  name: 'Winter',
  vehicle: 'one',
  unit: 'Daily',
  from: '2027-02-01',
  to: '2027-02-05',
  kind: 'Percent',
  amount: 20,
  weekdays: [],
  minimum: 1,
};
const input = {
  vehicle: 'one',
  from: '2027-01-31',
  days: 3,
  weekly: 540,
  daily: 100,
  rules: [rule],
  extras: [],
  options: [],
  tax: 0.15,
};
test('season boundaries, precedence, reset, blocks, duration and weekdays', () => {
  assert.equal(quote(input).baseAmount, 340);
  assert.equal(rateAt([rule], 'one', '2027-02-05', 'Daily', 100), 120);
  assert.equal(rateAt([rule], 'one', '2027-02-06', 'Daily', 100), 100);
  assert.equal(quote({ ...input, rules: [{ ...rule, kind: 'Fixed', amount: 80 }, rule] }).baseAmount, 260);
  assert.equal(quote({ ...input, rules: [{ ...rule, kind: 'Reset' }, rule] }).baseAmount, 300);
  assert.equal(quote({ ...input, rules: [{ ...rule, weekdays: [1] }] }).baseAmount, 320);
  assert.equal(quote({ ...input, rules: [{ ...rule, minimum: 4 }] }).baseAmount, 300);
  assert.match(quote({ ...input, days: 7, rules: [{ ...rule, kind: 'Blocked' }] }).error, /blocked/);
});
test('rates and discounts are applied before tax', () => {
  assert.equal(quote({ ...input, days: 7 }).baseAmount, 540);
  assert.equal(quote({ ...input, days: 30, monthly: 1900, unit: 'Monthly' }).baseAmount, 1900);
  assert.equal(quote({ ...input, days: 1, hourly: 26, hours: 2, unit: 'Hourly' }).baseAmount, 52);
  assert.equal(
    quote({ ...input, coupon: { code: 'X', percent: true, amount: 10, expires: '2030-01-01' } })
      .totalAmount,
    351.9,
  );
  assert.equal(
    quote({ ...input, coupon: { code: 'X', percent: false, amount: 500, expires: '2030-01-01' } })
      .totalAmount,
    0,
  );
});
test('same day bookings allow adjacent handovers', () => {
  const b = { ...SEED_BOOKINGS[0], returnDate: '2027-01-10', returnTime: '12:00 PM' };
  assert.ok(hasReservation([b], b.vehicleId, b.pickupDate, b.returnDate, '11:00', '12:30'));
  assert.ok(!hasReservation([b], b.vehicleId, b.pickupDate, b.returnDate, '12:00', '14:00'));
});
const entry = (kind: Entry['kind'], amount: number, id: string, source?: string): Entry => ({
  kind,
  amount,
  id,
  reference: id,
  at: '2027-01-01',
  method: 'cash',
  source,
});
test('reconciliation preserves pending history and prevents duplicate approvals and overpayment', () => {
  const start = { ...SEED_BOOKINGS[0], securityDeposit: 40 };
  const b = post(start, entry('Unverified', 100, 'p'));
  assert.equal(balance(b).status, 'Unverified');
  const partial = post(b, entry('Payment', 100, 'verify', 'p'));
  assert.equal(balance(partial).due, 256.13);
  assert.equal(balance(partial).status, 'Partial');
  assert.throws(() => post(partial, entry('Payment', 100, 'v2', 'p')));
  assert.throws(() => post(partial, entry('Payment', 1, 'p')));
  assert.throws(() => post(partial, entry('Payment', 257, 'over')));
  const full = post(partial, entry('Payment', 256.13, 'second'));
  assert.equal(balance(full).status, 'Paid');
  const held = post(full, entry('Deposit', 40, 'hold'));
  assert.equal(balance(held).paid, 356.13);
  assert.throws(() => post(held, entry('Release', 41, 'bad')));
  const released = post(held, entry('Release', 40, 'release'));
  assert.equal(balance(released).held, 0);
  assert.equal(balance(post(released, entry('Refund', 50, 'refund'))).due, 50);
  assert.equal(balance({ ...released, status: 'Cancelled' }).due, -356.13);
});
test('Zoho disabled, simulated OAuth, organization headers, pagination and failures', async () => {
  const env = {
    ZOHO_CLIENT_ID: 'test',
    ZOHO_CLIENT_SECRET: 'test',
    ZOHO_ORGANIZATION_ID: '42',
    ZOHO_REFRESH_TOKEN: 'test',
    ZOHO_DC: 'eu',
  };
  assert.equal(await invoices({}, 1), null);
  const send = async (url: RequestInfo | URL, options?: RequestInit) => {
    if (options?.method === 'POST') {
      assert.equal(String(url), 'https://accounts.zoho.eu/oauth/v2/token');
      return Response.json({ access_token: 'fixture' });
    }
    assert.match(String(url), /invoice\/v3\/invoices\?page=2/);
    const headers = new Headers(options?.headers);
    assert.equal(headers.get('Authorization'), 'Zoho-oauthtoken fixture');
    assert.equal(headers.get('X-com-zoho-invoice-organizationid'), '42');
    return Response.json({ code: 0, invoices: fixtures, page_context: { has_more_page: true } });
  };
  assert.deepEqual(await invoices(env, 2, send as typeof fetch), { rows: fixtures, more: true });
  await assert.rejects(invoices(env, 1, (async () => new Response(null, { status: 401 })) as typeof fetch));
});
