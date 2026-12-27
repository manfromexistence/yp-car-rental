const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const path = require('node:path');
const { startTestServer } = require('./test-server.cjs');

const repo = path.resolve(__dirname, '..');

(async () => {
  let server;
  let browser;
  const contexts = [];
  try {
    server = await startTestServer();
    const { base, tokens } = server;
    console.log('Isolated test server ready on', base, 'run', server.run);

    browser = await chromium.launch({ channel: 'chrome' });
    const allErrors = [];

    async function makeContext(role) {
      const context = await browser.newContext({ viewport: { width: 1360, height: 940 } });
      contexts.push(context);
      if (role && role !== 'public') {
        await context.addCookies([{ name: 'yp-test', value: tokens[role], url: base }]);
      }
      const page = await context.newPage();
      const errors = [];
      page.setDefaultTimeout(35000);
      page.setDefaultNavigationTimeout(120000);
      page.on('pageerror', (error) => {
        console.error(role, error.stack?.slice(0, 500));
        errors.push(`pageerror: ${error.message}`);
      });
      page.on('console', (message) => {
        if (message.type() !== 'error') return;
        const text = message.text();
        if (text.includes('favicon.ico')) return;
        if (/status of (401|403)/.test(text)) return; // deliberate authorization-boundary probes
        console.error(role, text.slice(0, 240));
        errors.push(`console: ${text}`);
      });
      return { context, page, errors };
    }

    const workspace = (page) =>
      page.evaluate(async () => {
        const response = await fetch('/api/workspace', {
          credentials: 'same-origin',
          cache: 'no-store',
        });
        return response.json();
      });

    const api = (page, action, payload) =>
      page.evaluate(
        async ({ action, payload }) => {
          const response = await fetch('/api/workspace', {
            method: 'POST',
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action, payload }),
          });
          let body = null;
          try {
            body = await response.json();
          } catch {
            /* empty */
          }
          return { status: response.status, body };
        },
        { action, payload },
      );

    async function waitWorkspace(page, predicate, label, timeout = 12000) {
      const start = Date.now();
      let last;
      while (Date.now() - start < timeout) {
        try {
          last = await workspace(page);
          if (predicate(last)) return last;
        } catch {
          /* page might be navigating */
        }
        await page.waitForTimeout(200);
      }
      throw new Error(
        `Timed out waiting for workspace ${label}: ` +
          JSON.stringify({
            revision: last?.revision,
            user: last?.user,
            bookings: last?.state?.bookings?.map((b) => [b.id, b.status]),
            coupons: last?.state?.coupons,
            history: last?.state?.history?.slice(0, 4),
          }),
      );
    }

    const waitHydrated = (page) =>
      page.waitForFunction(() => document.documentElement.dataset.workspaceReady === 'true', null, {
        timeout: 90000,
      });

    const goto = async (page, pathname, waitFor) => {
      // Finish the cold webpack compilation before opening a new browser context on that route.
      const warm = await page.request.get(base + pathname, { timeout: 120000 });
      assert.equal(warm.status(), 200);
      await warm.dispose();
      const response = await page.goto(base + pathname, { waitUntil: 'domcontentloaded' });
      assert.equal(response.status(), 200, `GET ${pathname}`);
      await waitHydrated(page);
      if (waitFor) await page.locator(waitFor).first().waitFor({ timeout: 90000 });
      return response;
    };

    /* ------------------------------------------------------------------ */
    /* 1. Public / anonymous session                                      */
    /* ------------------------------------------------------------------ */
    const pub = await makeContext('public');
    await goto(pub.page, '/');
    // Desktop / serves the rebranded MONO car-rental landing page.
    const monoHome = pub.page.locator('.mono-home');
    await monoHome.waitFor();
    const homeText = await monoHome.innerText();
    assert.match(await monoHome.locator('h1').innerText(), /YP\s*AUTO/);
    assert.match(homeText, /Studio-maintained cars, built for Miami roads — book in 60 seconds and drive away\./);
    assert.match(homeText, /A modern fleet that combines comfort, performance, and transparent weekly pricing/);
    for (const stat of ['60 sec', '46 MPG', '$0', '24/7']) assert.ok(homeText.includes(stat), stat);
    assert.match(homeText, /YP Auto Rental/);
    assert.doesNotMatch(homeText, /\bVitalis\b|\bBiomarkers\b|\bLongevity\b|\bHIPAA\b/);
    assert.equal(await monoHome.locator('img[src*="/mono/images/"]').count(), 0);
    assert.ok((await monoHome.locator('img[src^="/images/"]').count()) > 20);
    assert.ok((await monoHome.locator('img[src="/images/yp-logo.png"]').count()) >= 1);
    const nav = monoHome.locator('.mono-nav');
    assert.equal(await nav.evaluate((el) => getComputedStyle(el).display), 'flex');
    for (const label of ['Fleet', 'Gallery', 'Models', 'About']) {
      await nav.getByRole('link', { name: label, exact: true }).waitFor();
    }
    await pub.page.getByText('© 2026 YP Auto Rental LLC · Miami, Florida. All rights reserved.').waitFor();
    await pub.page.locator('img[alt="Download on the App Store"]').waitFor({ state: 'attached' });
    await pub.page.locator('img[alt="Get it on Google Play"]').waitFor({ state: 'attached' });
    const dock = pub.page.locator('[data-dev-dock]');
    await dock.getByRole('link', { name: 'Home', exact: true }).waitFor();
    const links = await dock.locator('a').evaluateAll((items) => items.map((a) => a.href));
    await dock.getByRole('link', { name: 'Health (Vitalis)' }).click();
    await pub.page.waitForURL('**/heath/');
    const heathSections = await pub.page.locator('.vitalis-scope main > section').allTextContents();
    assert.equal(heathSections.length, 12);
    assert.match(heathSections.join(' '), /\bVitalis\b/);
    assert.deepEqual(await dock.locator('a').evaluateAll((items) => items.map((a) => a.href)), links);
    await goto(pub.page, '/health/');
    assert.deepEqual(await pub.page.locator('.vitalis-scope main > section').allTextContents(), heathSections);
    await dock.getByRole('link', { name: 'Health (Vitalis)' }).waitFor();
    assert.equal(await dock.getByRole('link', { name: 'Health (Vitalis)' }).getAttribute('aria-current'), 'page');
    assert.deepEqual(await dock.locator('a').evaluateAll((items) => items.map((a) => a.href)), links);
    await dock.getByRole('link', { name: 'Home', exact: true }).click();
    await pub.page.waitForURL(base + '/');

    let ws = await waitWorkspace(
      pub.page,
      (j) => j.user === null && Array.isArray(j.state?.data?.fleet?.vehicles),
      'public landing',
    );
    assert.equal(ws.user, null);
    assert.equal(ws.state.bookings.length, 0);
    assert.equal(ws.state.customers.length, 0);
    assert.equal(ws.state.staffMembers.length, 0);
    assert.equal(ws.state.chatMessages.length, 0);
    assert.equal(ws.state.history.length, 0);
    assert.equal(ws.state.data.fleet.vehicles.length, 7);

    let status = await api(pub.page, 'settings.update', { patch: { businessName: 'Hacked' } });
    assert.equal(status.status, 401, 'anonymous write rejected');
    const zohoStatus = await pub.page.evaluate(async () => (await fetch('/api/zoho/?fixture=1')).status);
    assert.equal(zohoStatus, 401, 'anonymous Zoho read rejected');

    for (const pathname of ['/admin/', '/staff/', '/cms/', '/customer/']) {
      await pub.page.goto(base + pathname, { waitUntil: 'domcontentloaded' });
      assert.match(pub.page.url(), /\/sign-in\/?$/, `anonymous ${pathname} redirects to sign-in`);
      await pub.page.getByText('Sign-in unavailable').waitFor();
    }
    console.log('PASS public isolation + anonymous redirects');

    /* ------------------------------------------------------------------ */
    /* 2. Customer A session                                              */
    /* ------------------------------------------------------------------ */
    const cust = await makeContext('customer');
    await goto(cust.page, '/customer/?autostart=1&role=customer');
    await cust.page.getByRole('heading', { name: 'Hello, Test' }).waitFor({ timeout: 90000 });

    ws = await waitWorkspace(cust.page, (j) => j.user?.id === 'customer', 'customer A');
    assert.equal(ws.user.role, 'customer');
    assert.equal(ws.state.bookings.length, 0);
    assert.equal(ws.state.customers.length, 0);
    assert.equal(ws.state.staffMembers.length, 0);
    assert.equal(ws.state.chatMessages.length, 0);
    assert.equal(ws.state.inspections.length, 0);

    for (const [action, payload] of [
      ['booking.pos', { items: [] }],
      ['settings.update', { patch: { businessName: 'No' } }],
      ['vehicle.delete', { vehicleId: 'veh-altima' }],
      ['vehicle.save', { vehicle: { id: 'x', name: 'Nope' } }],
      ['ops.record', { description: 'nope', patch: {} }],
      ['cms.save', { data: {}, publishedAt: null }],
      ['payment.record', { bookingId: '#YP-4278', entry: {} }],
    ]) {
      const result = await api(cust.page, action, payload);
      assert.equal(result.status, 403, `customer cannot ${action}`);
    }
    for (const pathname of ['/admin/', '/staff/', '/cms/', '/admin/fleet/']) {
      await cust.page.goto(base + pathname, { waitUntil: 'domcontentloaded' });
      assert.match(cust.page.url(), /\/access-denied\/?$/, `customer ${pathname} denied`);
      await cust.page.getByText('Access denied').waitFor();
    }
    console.log('PASS customer authorization boundaries');

    /* ------------------------------------------------------------------ */
    /* 3. Customer B session (isolation)                                  */
    /* ------------------------------------------------------------------ */
    const other = await makeContext('other');
    await goto(other.page, '/customer/?autostart=1&role=customer');
    await other.page.getByRole('heading', { name: 'Hello, Test' }).waitFor({ timeout: 90000 });
    ws = await waitWorkspace(other.page, (j) => j.user?.id === 'other', 'customer B');
    assert.equal(ws.user.role, 'customer');
    assert.equal(ws.state.bookings.length, 0);
    console.log('PASS second customer session isolated');

    /* ------------------------------------------------------------------ */
    /* 4. Admin session: overview, shared CMS database, coupon setup      */
    /* ------------------------------------------------------------------ */
    const admin = await makeContext('admin');
    await goto(admin.page, '/admin/');
    await admin.page.locator('h1').first().waitFor({ timeout: 90000 });
    assert.equal(await admin.page.locator('h1').first().innerText(), 'Overview');
    await admin.page.getByText('$0', { exact: true }).first().waitFor({ timeout: 30000 });
    await admin.page.getByText('1', { exact: true }).first().waitFor();
    ws = await waitWorkspace(admin.page, (j) => j.user?.role === 'admin', 'admin');
    assert.equal(ws.state.bookings.length, 1);
    assert.equal(ws.state.staffMembers.length, 4);

    // CMS data remains available to the rental storefront independently of the Health homepage.
    const originalData = ws.state.data;
    const originalPublished = ws.state.publishedAt;
    const editedData = JSON.parse(JSON.stringify(originalData));
    editedData.hero.headline = 'Shared database headline for Miami';
    const cmsSaved = await api(admin.page, 'cms.save', {
      data: editedData,
      publishedAt: new Date().toISOString(),
    });
    assert.equal(cmsSaved.status, 200, JSON.stringify(cmsSaved.body));
    await pub.page.goto(base + '/', { waitUntil: 'domcontentloaded' });
    assert.equal((await workspace(pub.page)).state.data.hero.headline, editedData.hero.headline);
    assert.equal(await pub.page.locator('.mono-home').innerText(), homeText);
    const cmsRestored = await api(admin.page, 'cms.save', {
      data: originalData,
      publishedAt: originalPublished,
    });
    assert.equal(cmsRestored.status, 200);

    // Admin operations: create a 10% coupon through the real UI.
    await goto(admin.page, '/admin/operations/', 'h1');
    await admin.page.getByRole('heading', { name: 'Rental operations' }).waitFor();
    await admin.page.waitForTimeout(1800);
    await admin.page.getByLabel('Operations section').selectOption({ label: 'Seasonal pricing' });
    const rateForm = admin.page.locator('form:has([name="vehicle"])');
    await rateForm.locator('[name="name"]').fill('Winter');
    await rateForm.locator('[name="from"]').fill('2027-02-01');
    await rateForm.locator('[name="to"]').fill('2027-02-14');
    await rateForm.locator('[name="unit"]').selectOption('Daily');
    await rateForm.locator('[name="kind"]').selectOption('Fixed');
    await rateForm.locator('[name="amount"]').fill('100');
    await rateForm.getByRole('button', { name: 'Apply rates' }).click();
    await waitWorkspace(
      admin.page,
      (j) =>
        j.state.rules?.some(
          (r) => r.name === 'Winter' && r.vehicle === 'veh-altima' && r.amount === 100 && r.kind === 'Fixed',
        ),
      'seasonal rule stored',
    );
    const couponForm = admin.page.locator('form:has([name="code"])');
    await couponForm.locator('[name="code"]').fill('TEN');
    await couponForm.locator('[name="amount"]').fill('10');
    await couponForm.locator('[name="expires"]').fill('2031-01-01');
    await couponForm.getByRole('button', { name: 'Create coupon' }).click();
    await waitWorkspace(
      admin.page,
      (j) => j.state.coupons?.some((c) => c.code === 'TEN' && c.amount === 10 && c.percent),
      'coupon TEN stored',
    );
    console.log('PASS admin overview, CMS persistence, coupon in shared DB');

    /* ------------------------------------------------------------------ */
    /* 5. Admin forbidden? Staff boundary + customer checkout             */
    /* ------------------------------------------------------------------ */
    // Customer A books through the public vehicle page with the coupon from the DB.
    await goto(cust.page, '/fleet/veh-altima/');
    await cust.page.getByLabel('Pickup date').first().waitFor({ timeout: 60000 });
    await cust.page.waitForTimeout(1200);
    await cust.page.getByLabel('Pickup date').first().fill('2027-02-09');
    await cust.page.getByLabel('Return date').first().fill('2027-02-11');
    await cust.page.getByLabel('Coupon').fill('TEN');
    await cust.page.getByText('$207.00').first().waitFor();
    await cust.page.getByRole('button', { name: 'Book Now' }).click();
    await cust.page.getByRole('button', { name: 'Continue' }).click();
    await cust.page.getByRole('button', { name: 'Continue to Payment' }).click();
    await cust.page.locator('input[type=checkbox]').first().check();
    await cust.page.getByLabel('Payment timing').selectOption('Booking deposit');
    await cust.page.getByPlaceholder('Booking deposit').fill('50');
    await cust.page.getByRole('button', { name: 'Pay Now' }).click();
    await cust.page.getByText('Booking Confirmed!').waitFor({ timeout: 30000 });
    await cust.page
      .getByText(/Balance at pickup/)
      .first()
      .waitFor();

    ws = await waitWorkspace(
      cust.page,
      (j) =>
        j.state.bookings?.length === 1 &&
        j.state.bookings[0].id === '#YP-4279' &&
        Math.abs(j.state.bookings[0].totalAmount - 207) < 0.005 &&
        j.state.bookings[0].payments?.[0]?.amount === 50,
      'customer booking #YP-4279',
    );
    assert.equal(ws.state.bookings[0].customerId, 'customer');
    assert.equal(ws.state.bookings[0].customerName, 'Test customer');
    assert.equal(ws.state.bookings[0].status, 'Confirmed');

    // Persist across hard reload and remain private to customer A.
    await cust.page.reload({ waitUntil: 'domcontentloaded' });
    ws = await waitWorkspace(
      cust.page,
      (j) => j.state.bookings?.[0]?.id === '#YP-4279',
      'customer A reload persisted',
    );
    assert.equal(ws.state.bookings.length, 1);
    await other.page.reload({ waitUntil: 'domcontentloaded' });
    ws = await waitWorkspace(other.page, (j) => j.user?.id === 'other', 'customer B reload');
    assert.equal(ws.state.bookings.length, 0);
    console.log('PASS customer checkout persisted in shared DB and isolated from customer B');

    /* ------------------------------------------------------------------ */
    /* 6. Staff session: sees booking, completes pickup + return           */
    /* ------------------------------------------------------------------ */
    const staff = await makeContext('staff');
    console.log('Opening staff workspace');
    await goto(staff.page, '/staff/');
    await staff.page.getByText('Hello, Staff').first().waitFor({ timeout: 90000 });

    status = await api(staff.page, 'settings.update', { patch: { businessName: 'No' } });
    assert.equal(status.status, 403, 'staff cannot change admin settings');
    status = await api(staff.page, 'cms.save', { data: {}, publishedAt: null });
    assert.equal(status.status, 403, 'staff cannot edit CMS');
    await staff.page.goto(base + '/admin/', { waitUntil: 'domcontentloaded' });
    assert.match(staff.page.url(), /\/access-denied\/?$/, 'staff cannot open admin');
    await staff.page.goto(base + '/cms/', { waitUntil: 'domcontentloaded' });
    assert.match(staff.page.url(), /\/access-denied\/?$/, 'staff cannot open CMS');

    await goto(staff.page, '/staff/');
    await staff.page.getByText('Hello, Staff').first().waitFor({ timeout: 60000 });
    await staff.page.waitForTimeout(1600);
    await staff.page.getByText('Bookings', { exact: true }).first().click();
    await staff.page.getByText('#YP-4279').first().waitFor({ timeout: 30000 });

    async function inspect(stage) {
      const card = staff.page
        .locator('div.rounded-2xl', { hasText: '#YP-4279' })
        .filter({ has: staff.page.getByRole('button', { name: `${stage} inspection` }) })
        .first();
      await card.getByRole('button', { name: `${stage} inspection` }).click();
      await staff.page.getByRole('button', { name: 'Next', exact: true }).click();
      await staff.page.getByRole('button', { name: 'Next: Photos' }).click();
      await staff.page
        .locator('input[type=file]')
        .first()
        .setInputFiles(path.join(repo, 'app', 'icon.png'));
      await staff.page.getByAltText('Inspection capture 1').first().waitFor();
      await staff.page.getByRole('button', { name: 'Review & Complete' }).click();
      await staff.page.getByRole('button', { name: 'Complete Inspection' }).click();
      await staff.page.getByText('#YP-4279').first().waitFor({ timeout: 30000 });
    }

    console.log('Checking pickup');
    await inspect('Pickup');
    await waitWorkspace(
      staff.page,
      (j) =>
        j.state.bookings?.find((b) => b.id === '#YP-4279')?.status === 'Active' &&
        j.state.inspections?.length === 1 &&
        j.state.inspections[0].stage === 'Pickup' &&
        j.state.inspections[0].photos?.length === 1,
      'pickup inspection stored',
    );

    console.log('Checking return');
    await inspect('Return');
    ws = await waitWorkspace(
      staff.page,
      (j) =>
        j.state.bookings?.find((b) => b.id === '#YP-4279')?.status === 'Completed' &&
        j.state.inspections?.length === 2 &&
        j.state.inspections.some((i) => i.stage === 'Return') &&
        j.state.inspections.every((i) => i.photos?.length === 1),
      'return inspection stored',
    );
    assert.equal(ws.state.bookings.find((b) => b.id === '#YP-4279').inspectionStatus, 'Completed');
    console.log('PASS staff authorization + pickup/return inspections persisted');

    /* ------------------------------------------------------------------ */
    /* 7. Admin reconciliation on /admin/invoices                         */
    /* ------------------------------------------------------------------ */
    await goto(admin.page, '/admin/invoices/', 'h1');
    await admin.page.waitForTimeout(1500);
    await admin.page.getByText('Payment reconciliation').click();
    await admin.page
      .getByText(/Outstanding \$157\.00/)
      .first()
      .waitFor({ timeout: 30000 });
    const financeForm = admin.page.locator('form:has([name="reference"])');
    await financeForm.locator('[name="amount"]').fill('157');
    await financeForm.locator('[name="reference"]').fill('cash-2');
    await financeForm.getByRole('button', { name: 'Record transaction' }).click();
    await admin.page.getByText('Recorded cash-2').waitFor({ timeout: 30000 });
    await waitWorkspace(
      admin.page,
      (j) => {
        const b = j.state.bookings?.find((x) => x.id === '#YP-4279');
        return b?.payments?.some((e) => e.reference === 'cash-2' && e.amount === 157);
      },
      'payment cash-2 stored',
    );
    // Reload and confirm reconciliation persisted from the DB.
    await admin.page.reload({ waitUntil: 'domcontentloaded' });
    await waitHydrated(admin.page);
    await admin.page.getByText('Payment reconciliation').click();
    await admin.page
      .getByText(/Outstanding \$0\.00/)
      .first()
      .waitFor({ timeout: 30000 });
    console.log('PASS admin payment reconciliation persisted');

    /* ------------------------------------------------------------------ */
    /* 8. Admin POS creates second booking for another customer           */
    /* ------------------------------------------------------------------ */
    await goto(admin.page, '/admin/fleet/', 'h1');
    await admin.page.getByRole('heading', { name: 'Fleet & Rental Counter' }).waitFor({ timeout: 60000 });
    await admin.page.waitForTimeout(1600);
    await admin.page.getByRole('button', { name: 'Add Nissan Altima to rental builder' }).click();
    const drawerToggle = admin.page.getByRole('button', { name: /View rental builder/ });
    if (await drawerToggle.isVisible()) await drawerToggle.click();
    await admin.page.getByLabel('Pickup date').first().fill('2027-02-02');
    for (let i = 0; i < 5; i += 1) {
      await admin.page
        .getByRole('button', { name: 'Decrease rental days for Nissan Altima' })
        .first()
        .click();
    }
    await admin.page.getByText('Full Protection Coverage', { exact: true }).first().click();
    await admin.page.getByLabel('Coupon per vehicle').first().selectOption('TEN');
    await admin.page
      .getByRole('button', { name: /Confirm Booking.*207/ })
      .first()
      .click();
    await waitWorkspace(
      admin.page,
      (j) =>
        j.state.bookings?.some(
          (b) => b.id === '#YP-4280' && Math.abs(b.totalAmount - 207) < 0.005 && b.customerId === 'cust-1',
        ),
      'admin POS booking #YP-4280',
    );
    await goto(admin.page, '/admin/bookings/', 'h1');
    await admin.page.getByText('#YP-4280').first().waitFor({ timeout: 30000 });

    // Customer A still sees only their own booking; customer B sees none.
    ws = await workspace(cust.page);
    assert.deepEqual(
      ws.state.bookings.map((b) => b.id),
      ['#YP-4279'],
    );
    ws = await workspace(other.page);
    assert.equal(ws.state.bookings.length, 0);
    console.log('PASS admin POS booking shared with staff/admin only where authorised');

    /* ------------------------------------------------------------------ */
    /* 9. Staff sees admin-created booking + customer chat flows          */
    /* ------------------------------------------------------------------ */
    await staff.page.getByText('Bookings', { exact: true }).first().click();
    await staff.page.getByText('#YP-4280').first().waitFor({ timeout: 30000 });

    // Customer A sends a support chat message; staff sees it and replies.
    await goto(cust.page, '/customer/?autostart=1&role=customer');
    await cust.page.getByRole('heading', { name: 'Hello, Test' }).waitFor({ timeout: 90000 });
    await cust.page.waitForTimeout(1200);
    await cust.page
      .getByRole('navigation', { name: 'Customer navigation' })
      .getByRole('button', { name: /Chat/ })
      .click();
    const chatInput = cust.page.getByLabel('Chat message');
    await chatInput.fill('Can I pick up early at MIA?');
    await chatInput.press('Enter');
    await waitWorkspace(
      cust.page,
      (j) =>
        j.state.chatMessages?.some((m) => m.sender === 'user' && m.text === 'Can I pick up early at MIA?'),
      'customer chat stored',
    );
    await goto(staff.page, '/staff/');
    await staff.page.getByText('Hello, Staff').first().waitFor({ timeout: 60000 });
    await staff.page.waitForTimeout(1600);
    await staff.page.getByText('Calendar, pricing & operations').click();
    await staff.page.getByLabel('Operations section').selectOption({ label: 'Communications' });
    await staff.page.getByText('Customer portal conversation').click();
    await staff.page.getByText('Can I pick up early at MIA?').first().waitFor({ timeout: 30000 });
    await staff.page.getByLabel('Reply to customer').selectOption('customer');
    const replyInput = staff.page.getByPlaceholder('Reply to customer');
    await replyInput.fill('Yes, Bay A4 is ready for early pickup.');
    await staff.page.getByRole('button', { name: 'Send reply' }).click();
    await waitWorkspace(
      staff.page,
      (j) =>
        j.state.chatMessages?.some(
          (m) => m.sender === 'support' && m.text === 'Yes, Bay A4 is ready for early pickup.',
        ),
      'staff chat reply stored',
    );
    await waitWorkspace(
      cust.page,
      (j) =>
        j.state.chatMessages.some(
          (m) => m.sender === 'support' && m.text === 'Yes, Bay A4 is ready for early pickup.',
        ),
      'reply delivered to customer A',
    );
    assert.equal(
      (await workspace(other.page)).state.chatMessages.length,
      0,
      'customer B cannot see customer A conversation',
    );
    console.log('PASS cross-session customer ↔ staff chat via shared DB');

    // Staff workflow: publish a vehicle submission; it must land in the shared
    // fleet store so anonymous visitors and admin see it.
    await staff.page.getByLabel('Operations section').selectOption({ label: 'Vehicle submissions' });
    await staff.page.locator('[name="title"]').fill('Test sedan');
    for (const [key, value] of Object.entries({
      Plate: 'QA-901',
      Year: '2025',
      Seats: '5',
      Location: 'Miami',
      Daily: '80',
      Weekly: '450',
    })) {
      await staff.page.locator(`[name="${key}"]`).fill(value);
    }
    await staff.page.getByRole('button', { name: 'Create record' }).click();
    await staff.page.getByText('Saved', { exact: true }).waitFor();
    await staff.page.getByRole('button', { name: 'Pending review' }).click();
    await waitWorkspace(
      staff.page,
      (j) => j.state.tasks?.some((t) => t.title === 'Test sedan' && t.status === 'Pending review'),
      'vehicle submission pending review',
    );
    await staff.page.getByRole('button', { name: 'Published' }).click();
    ws = await waitWorkspace(
      staff.page,
      (j) =>
        j.state.vehicles?.some((v) => v.name === 'Test sedan' && v.plate === 'QA-901') &&
        j.state.data?.fleet?.vehicles?.some((v) => v.name === 'Test sedan' && v.visible) &&
        j.state.tasks?.some((t) => t.title === 'Test sedan' && t.status === 'Published'),
      'vehicle submission published into shared fleet',
    );
    const publicWs = await workspace(pub.page);
    assert.ok(publicWs.state.data.fleet.vehicles.some((v) => v.name === 'Test sedan'));
    console.log('PASS staff vehicle submission write-through to shared DB');

    /* ------------------------------------------------------------------ */
    /* 10. Console/page errors                                            */
    /* ------------------------------------------------------------------ */
    for (const entry of [pub, cust, other, admin, staff]) {
      for (const error of entry.errors) allErrors.push(error);
    }
    assert.deepEqual(allErrors, [], 'console/page errors detected');

    console.log('ALL SESSION PARITY CHECKS PASSED');
  } catch (error) {
    console.error('SESSION PARITY FAILED:', error);
    if (server?.logs?.length) {
      console.error('--- test server log (tail) ---\n' + server.logs.slice(-25).join(''));
    }
    process.exitCode = 1;
  } finally {
    for (const context of contexts) {
      try {
        await context.close();
      } catch {
        /* ignore */
      }
    }
    if (browser) await browser.close().catch(() => {});
    if (server) await server.stop();
  }
})();
