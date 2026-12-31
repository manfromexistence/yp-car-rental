const { chromium } = require('playwright-core'),
  assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome' }),
    page = await browser.newPage({ viewport: { width: 1360, height: 940 } }),
    base = 'http://localhost:' + (Number(process.env.YP_TEST_PORT) || 3000);
  const errors = [];
  page.setDefaultTimeout(30000);
  page.setDefaultNavigationTimeout(100000);
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  const nav = async (path) => {
    const r = await page.goto(base + path);
    assert.equal(r.status(), 200);
    await page.waitForTimeout(1400);
  };
  const text = (t) => page.getByText(t, { exact: true }).first(),
    btn = (t) => page.getByRole('button', { name: t, exact: true }).first().click(),
    section = async (name) => {
      await page.getByLabel('Operations section').selectOption({ label: name });
      console.log(name);
    },
    fill = (k, v) =>
      page
        .locator('[name="' + k + '"]')
        .first()
        .fill(v),
    see = (t) => page.getByText(t).first().waitFor(),
    choose = (k, v) =>
      page
        .locator('[name="' + k + '"]')
        .first()
        .selectOption({ label: v });
  try {
    await nav('/admin/operations/');
    await section('Payments');
    await choose('kind', 'Unverified');
    await fill('amount', '100');
    await fill('reference', 'transfer-1');
    await btn('Record transaction');
    await btn('Verify');
    await see('Outstanding $256.13');
    await section('Zoho invoices');
    await see('Zoho disconnected');
    await btn('Load test fixtures');
    await see('Reconciled');
    await section('Pricing & availability');
    await fill('hour', '25');
    await fill('month', '1800');
    await fill('deposit', '40');
    await btn('Save rental terms');
    await section('Seasonal pricing');
    await fill('name', 'Winter');
    await fill('from', '2027-02-01');
    await fill('to', '2027-02-14');
    await fill('amount', '100');
    await btn('Apply rates');
    await see('Rates updated');
    await fill('code', 'TEN');
    await page.getByPlaceholder('Discount', { exact: true }).fill('10');
    await fill('expires', '2031-01-01');
    await btn('Create coupon');
    await see('Coupon created');
    await section('Customers');
    await text('Import customers from CSV').click();
    await page.getByLabel('CSV file').setInputFiles({
      name: 'a.csv',
      mimeType: 'text/csv',
      buffer: Buffer.from('Name,Email,Phone\nTest Customer,test@example.org,1234567890'),
    });
    await see('Test Customer');
    await section('Staff applications');
    await fill('title', 'Demo Recruit');
    await fill('Email', 'demo@example.org');
    await fill('Position', 'Agent');
    await btn('Create record');
    await btn('Approved');
    await section('Staff directory');
    await see('Demo Recruit');
    await section('Staff instructions');
    await fill('title', 'Check tires');
    await fill('Due', '2027-02-01');
    await btn('Create record');
    await btn('Read');
    await btn('In progress');
    await btn('Completed');
    await section('Vehicle submissions');
    await fill('title', 'Test sedan');
    for (const [k, v] of Object.entries({
      Plate: 'QA-901',
      Year: '2025',
      Seats: '5',
      Location: 'Miami',
      Daily: '80',
      Weekly: '450',
    }))
      await fill(k, v);
    await btn('Create record');
    await btn('Pending review');
    await btn('Published');
    await section('Booking calendar');
    await page
      .locator('tbody')
      .getByText(/Test sedan/)
      .waitFor();
    await section('Maintenance');
    await fill('title', 'Test repair');
    await fill('Due', '2027-01-01');
    await fill('Mileage', '500');
    await fill('Cost', '90');
    await btn('Create record');
    await btn('In progress');
    await btn('Completed');
    await section('My account');
    await fill('title', 'Local tester');
    await fill('Email', 'local@example.org');
    await fill('Phone', '123456789');
    await btn('Create record');
    await section('Templates');
    await fill('title', 'Vehicle ready');
    await btn('Create record');
    await section('Communications');
    await page.getByLabel('Use template').selectOption('Vehicle ready');
    await choose('Channel', 'Staff chat');
    await fill('Recipient', 'Team');
    await btn('Create record');
    await btn('Scheduled');
    await section('Automations');
    await fill('title', 'New rental {booking}');
    await btn('Create record');
    await nav('/fleet/veh-altima/');
    await page.getByLabel('Return date').first().fill('2027-02-11');
    await page.getByLabel('Pickup date').first().fill('2027-02-09');
    await page.getByLabel('Coupon').fill('TEN');
    await see('$207.00');
    await btn('Book Now');
    await btn('Continue');
    await btn('Continue to Payment');
    await page.locator('input[type=checkbox]').first().check();
    await page.getByLabel('Payment timing').selectOption('Booking deposit');
    await page.getByPlaceholder('Booking deposit').fill('50');
    await btn('Pay Now');
    await see('Balance at pickup · $157.00');
    await see('Booking Confirmed!');
    console.log('checkout OK');
    await nav('/staff/');
    await text('Calendar, pricing & operations').click();
    await section('Communications');
    await see('New rental #YP-4279');
    await section('Activity log');
    await see('New → Confirmed');
    await text('Bookings').first().click();
    for (const stage of ['Pickup', 'Return']) {
      await btn(stage + ' inspection');
      await btn('Next');
      await btn('Next: Photos');
      await page.locator('input[type=file]').first().setInputFiles('app/icon.png');
      await page.getByAltText('Inspection capture 1').waitFor();
      await btn('Review & Complete');
      await btn('Complete Inspection');
      console.log(stage);
    }
    await text('Inspections Log').click();
    await see('#YP-4279 · Return');
    assert.equal(await page.locator('img[alt*="inspection 1"]').count(), 2);
    await nav('/admin/invoices/');
    await text('Payment reconciliation').click();
    await see('Outstanding $157.00');
    async function transaction(kind, amount, ref) {
      await choose('kind', kind);
      await fill('amount', amount);
      await fill('reference', ref);
      await btn('Record transaction');
      await see('Recorded ' + ref);
    }
    await transaction('Payment', '157', 'cash-2');
    await transaction('Deposit', '40', 'hold-1');
    await transaction('Release', '40', 'release-1');
    await transaction('Refund', '10', 'refund-1');
    await see('Outstanding $10.00');
    await page.reload();
    await page.waitForTimeout(1200);
    await text('Payment reconciliation').click();
    await see('Outstanding $10.00');
    await nav('/admin/fleet/');
    await btn('Add Nissan Altima to rental builder');
    const drawer = page.getByRole('button', { name: /View rental builder/ });
    if (await drawer.isVisible()) await drawer.click();
    await page.getByLabel('Pickup date').first().fill('2027-02-02');
    for (let i = 0; i < 5; i++) await btn('Decrease rental days for Nissan Altima');
    await page.getByText('Full Protection Coverage', { exact: true }).first().click();
    await page.getByLabel('Coupon per vehicle').selectOption('TEN');
    await page.getByRole('button', { name: /Confirm Booking.*207/ }).click();
    await nav('/admin/bookings/');
    await see('#YP-4280');
    console.log('POS quote matches customer');
    await nav('/admin/operations/');
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(600);
    for (const name of await page.getByLabel('Operations section').locator('option').allTextContents()) {
      await section(name);
      await page.waitForTimeout(120);
      assert.ok(
        await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
        name + ' overflow',
      );
    }
    assert.deepEqual(errors, []);
    console.log('ALL PASS');
  } catch (e) {
    console.log(e.message, (await page.locator('body').innerText()).slice(-850));
    process.exitCode = 1;
  } finally {
    await browser.close();
  }
})();
