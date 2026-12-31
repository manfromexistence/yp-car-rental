// Isolated WKWebView transport double. Never calls the production site.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
async function run() {
  const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome', headless: true });
  try {
    for (const role of ['customer', 'staff', 'admin']) {
      const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
      page.setDefaultTimeout(3500);
      const errors = [];
      page.on('pageerror', (err) => errors.push(err.message));
      await page.route('**/*', async (r) => {
        const url = new URL(r.request().url());
        const file = path.resolve('out', '.' + (url.pathname === '/' ? '/index.html' : url.pathname));
        if (
          url.hostname !== 'localhost' ||
          !file.startsWith(path.resolve('out') + path.sep) ||
          !fs.existsSync(file)
        ) {
          errors.push(url.pathname);
          return r.abort();
        }
        await r.fulfill({ path: file });
      });
      await page.addInitScript((role) => {
        const vehicle = {
          name: 'Test Car',
          id: '1',
          imageUrl: '/images/nissan-altima.jpg',
          gallery: ['/images/nissan-altima.jpg'],
          status: 'Available',
          weeklyPrice: 540,
          seats: 5,
          features: [],
          category: 'Sedan',
          rating: 4.5,
          mileage: 20000,
          location: 'Miami',
          plate: 'TEST',
        };
        const price = { days: 7, baseAmount: 540, taxAmount: 20, addOnsAmount: 0, totalAmount: 560 };
        const booking = {
          ...price,
          id: '42',
          vehicleId: '1',
          vehicleName: 'Test Car',
          customerName: 'Test User',
          pickupDate: '2027-01-10',
          returnDate: '2027-01-17',
          status: 'Confirmed',
          inspectionStatus: 'Pending',
        };
        window.calls = [];
        window.webkit = {
          messageHandlers: {
            ypBridge: {
              postMessage({ id, command, payload }) {
                window.calls.push(command);
                const reply = {
                  wp_login: { role, fullName: 'Test User', email: 'test@example.com' },
                  wp_get_vehicles: [vehicle],
                  wp_get_bookings: role === 'customer' ? [] : [booking],
                  wp_get_quote: price,
                  wp_create_booking: { ...booking, status: 'Pending' },
                  wp_submit_inspection: { id: '9' },
                  wp_admin_overview: {
                    totalBookings: 101,
                    availableVehicles: 27,
                    revenue: 5634,
                    activeRentals: 13,
                  },
                };
                if (command === 'wp_create_booking' && payload.totalAmount !== 560)
                  throw Error('Wrong total');
                if (command === 'wp_submit_inspection' && (!payload.photos[0] || payload.bookingId !== '42'))
                  throw Error('Missing photo or booking');
                if (role === 'admin') return Promise.resolve(reply[command]);
                window.ypReply(id, reply[command]);
              },
            },
          },
        };
        if (role === 'admin')
          window.__TAURI_INTERNALS__ = {
            invoke: (command, { payload }) =>
              window.webkit.messageHandlers.ypBridge.postMessage({ command, payload }),
          };
      }, role);
      const click = (text) => page.getByText(text, { exact: true }).first().click();
      try {
        await page.goto('http://localhost/');
        await click('Sign In');
        await page.locator('input').first().fill('test@example.com');
        await page.locator('input[type=password]').fill('test-only');
        await page.locator('button[type=submit]').click();
        if (role === 'customer') {
          await click('Test Car');
          await click('Book Now');
          await click('Continue');
          await click('Continue');
          await page.locator('.ma-check').click();
          await click('Request booking');
          await page.getByText('Pending', { exact: true }).first().waitFor();
        } else if (role === 'staff') {
          await click('Vehicle Inspections');
          await click('Next');
          await click('Next');
          await page.locator('input[type=file]').first().setInputFiles('public/images/yp-logo.png');
          await page.locator('img[alt="Inspection photo 1"]').waitFor();
          await click('Next');
          await click('Complete Inspection');
          await page.getByText('Inspection Complete!', { exact: true }).waitFor();
        } else await page.getByText('101', { exact: true }).first().waitFor();
        assert.deepEqual(errors, []);
        console.log(role, await page.evaluate(() => window.calls.join(',')));
      } catch (e) {
        console.error(
          role,
          errors,
          (await page.locator('body').innerText()).slice(0, 350),
          String(e).slice(0, 150),
        );
        process.exitCode = 1;
      }
      await page.close();
    }
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
