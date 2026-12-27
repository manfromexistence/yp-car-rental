# YP Auto Rental reference audit

Inspected the [public Scion listing](https://bmf-luxury-ch-342200.hostingersite.com/car-services/2013-scion-fr-s/), [WordPress admin](https://bmf-luxury-ch-342200.hostingersite.com/wp-admin/) and [staff workspace](https://bmf-luxury-ch-342200.hostingersite.com/staff/). The panel URLs nested under the listing returned 404. The root paths opened the two workspaces. No live booking, payment or settings change was submitted.

## Booking

The public example is a white 2013 Scion FR-S, listed as a sports car with five seats, four doors and gasoline fuel. The listing exposes availability, gallery, features, specifications, seasonal rates, policies and reviews. It shows a standard daily rate of $100 for all dates, a $40 security deposit and flexible cancellation. It lists both limited and unlimited mileage. The detail page did not establish which mileage policy applies or the price of optional extras.

The customer chooses a pickup branch, daily rental, pickup date and time and return date and time. The quote breaks out duration, rate, subtotal, taxes or fees, extras and total. The page links onward to reservation receipt, tracking, pickup photos and contracts. The listing alone does not establish the final tax, proration, payment or refund rules.

YP keeps its own vehicles and branches. The reference staff view showed a $540 weekly Scion rate. The reference booking list was empty and Zoho reported that invoices were unavailable. These observations limit comparison of approval permissions, settlement and post-booking behavior.

## Rental workflows

Open `/staff/` or `/admin/operations/` for rental operations. Admin also has the POS builder in `/admin/fleet/` and reconciliation in `/admin/invoices/`.

| Area | Implemented behavior | Limits and assumptions |
| --- | --- | --- |
| Pricing | Hourly, daily, weekly and monthly terms. Apply fixed or percentage changes, resets, minimum stays and blocked dates to multiple vehicles. Filter weekdays and copy periods. | Inclusive rule dates, latest matching rule takes precedence. Same-day hourly rentals round up. Weekly pricing starts at seven days by default and monthly proration uses 30 days. Weekly extras have a one-week minimum. |
| Reservations | Time-aware availability, adjacent handovers, fleet calendar, booking filters, contract schedules, pickup and return inspections with photos. Damage can put a vehicle into maintenance. | YP uses Active for In Progress. Photo records live in the shared SQLite database. |
| Payments | Coupons before tax, simulated full payment, deposit or pay at pickup. Verify pending entries, track outstanding balances, void entries, issue local refunds and record security deposits and releases separately. | No gateway transactions. A refund reduces the paid amount and reopens the corresponding balance. |
| Zoho | Read-only invoice list and comparison. Server route `/api/zoho/` supports Zoho Invoice and Books, OAuth refresh, regions and pagination. | Disconnected without Zoho credentials. Fixture mode returns synthetic data after a staff/admin role check. No live organization tested, invoice writes, CRM or Inventory sync. |
| Fleet and customers | CSV imports, exports, submission review, draft, clone, publish, archive, trash and restore controls, maintenance work orders. | Data persists in the shared SQLite database. |
| Staff | Applications, directory, account, assigned instructions, reports, activity history, templates, support replies, scheduled queues and automation rules. | Application approval does not grant Clerk permissions. Messages stay in the shared database; no delivery service or durable background scheduler. |

## Shared database

Browser-local rental persistence has been replaced with a server-only SQLite workspace stored at `YP_DATABASE_PATH` or `.yp-data/rentals.sqlite` (gitignored). The database uses Node's built-in `node:sqlite`. Use Node 22.13+ on a persistent host. Keep the database outside public directories, restrict file permissions, and use SQLite-aware backups. Separate replicas with separate disks will not share this database. Existing browser data is left untouched and is not automatically imported or assigned to Clerk accounts.

- `workspace` stores the canonical workspace state (fleet, CMS, bookings, inspections, rules, coupons, tasks, audit history) as a revisioned JSON document.
- `accounts` stores per-user profile and favorites, including uploaded license/ID images.
- `changes` stores a revisioned audit trail of mutations.
- `/api/workspace` is the only read/write endpoint. Every mutation is validated and authorised server-side against the current identity; customer sessions receive a filtered view (own bookings, own chat, visible fleet only) and never receive admin data.
- The client stores (`useAppStore`, `useCmsStore`, `useOps`) hydrate from `/api/workspace` on load, queue mutations in order, refresh periodically/focus, and reconcile with the server snapshot. CMS edits save for admins; staff fleet edits use a narrow `fleet.upsert` action.
- An isolated test server can use `YP_TEST_RUN` and random `YP_SESSION_*` tokens. In that mode only, a disposable database is created under the OS temp directory and cookies `yp-test` select one of four isolated identities (`admin`, `staff`, `customer`, `other` customer).

Revenue is calculated from payments less refunds. Deposits are held separately. The dashboard excludes cancelled and failed bookings, counts only Active rentals as out, and plots saved records by UTC day. Changes are recorded with actor and timestamp for the latest 500 writes. Concurrent edits to the same CMS document or task list can still overwrite earlier edits.

The server acquires a SQLite write lock before reading the state for each mutation. It calculates prices and checks conflicting reservations while holding that lock. It commits an entire POS cart together. Both checkout screens wait for the database response before showing a confirmation number. Account email, verification status and customer booking ownership come from the authenticated identity. A staff chat reply must target an existing customer thread.

## Landing page

The root route (`>= 768px`, non-Tauri) renders the promoted MONO layout rebranded for YP Auto Rental: floating pill navbar (`Fleet`, `Gallery`, `Models`, `About`, `Open App`, `Book Now`), oversized outlined `YP AUTO` wordmark, exact hero tagline, 4-column stat strip (`60 sec`, `46 MPG`, `$0`, `24/7`), full-bleed feature band, and verified `/images/*.jpg` car photos in place of every MONO architecture/house image. The MONO footer has been replaced with the YP footer carrying the App Store and Google Play badges, portal links and `© 2026 YP Auto Rental LLC · Miami, Florida. All rights reserved.` The shared bottom dock remains on `/`. The official YP Auto Rental cutout logo (`public/images/yp-logo.png`, plus a white variant `yp-logo-white.png` and compact `yp-mark*.png` for dark/collapsed surfaces) is used in the MONO navbar/footer and across the admin, staff, customer, auth and mobile landing headers via `YpLogo` / `YpBrandLogo`. Mobile (`< 768px`) and Tauri continue to render `YpAppEntry`. `/mono` still serves the rebranded MONO page, while the old Vitalis-based landing page is archived at `/vitalis-landing` alongside `/heath` and `/health`, which remain the untouched Vitalis template with the bottom dock active on the Health entry. Optional sandbox links appear only when those routes are installed. The CMS still manages the separate rental layout and shared fleet.

The rental CMS layout includes search, a filterable fleet preview, rental extras, pickup locations and rental FAQs. Extras use the same weekly prices as checkout. Selecting a location fills the search form. Airport locations also activate the airport pickup tab.

The App Store and Google Play badges appear only in the footer. The default links open the general storefronts. When YP publishes its apps, enter the direct listing URLs under CMS → Footer Links. The large app promotion and phone mockup remain removed.

Chrome checks covered 17 widths from 320 through 1920 pixels. Both badge images loaded side by side, and the homepage had no horizontal overflow or missing anchor targets. South Beach and airport pickup were checked through the search form.

## Verification

Run `bun run test:database` to race separate Node processes against one temporary database and verify restart persistence, stale total rejection and cart rollback. Run `bun run test:unit` for pricing, payment ledger, Zoho fixtures and reservation logic. Run `bun run test:session` for the isolated multi-session browser suite: it starts its own dev test server on a random port, generates random session tokens, uses a disposable temp SQLite database, and drives separate Chrome contexts for anonymous, customer A, customer B, staff and admin.

Verification coverage

- Production build passed with 140 static pages. The project skips type checking in the build. A separate TypeScript check passed across 43 relevant files.
- The built homepage passed Chrome checks at 360, 390, 768, 820, 1024, 1280 and 1440 pixels with no document overflow or console errors. With Clerk keys blank, private routes returned 307 to sign-in, and anonymous workspace writes and Zoho fixture reads returned 401.
- The database race test committed one of two concurrent reservations, verified persistence from another process, rejected a stale price, and rolled back a conflicting cart.

- `bun run test:unit`: 13/13 passed.
- `bun run test:session`: all checks passed, with zero unexpected console/page errors:
  - Anonymous visitors read only the public workspace, are redirected from `/admin/`, `/staff/`, `/cms/`, `/customer/` to `/sign-in/`, and receive 401 on writes and Zoho reads.
  - Customer A cannot call admin/staff mutations (403) or open private routes; Customer B cannot see Customer A's booking.
  - Admin creates a seasonal rate, a 10% coupon, edits CMS content (persisted in the workspace), reconciles a payment, and creates a POS booking.
  - Customer A checks out a two-day rental for $207 with a $50 deposit, matching the admin POS quote; the booking persists after reload.
  - Staff completes pickup and return inspections with photo records; statuses, payments and inspection counts persist in the shared DB.
  - Customer and staff replies cross sessions without exposing the conversation to Customer B, and a staff vehicle submission publishes into the shared fleet visible to anonymous visitors.
- `bun run dev` without test configuration serves the public site and redirects private routes to `/sign-in/`, where "Sign-in unavailable" is shown because Clerk keys are blank.

## Authentication

Set `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` together and restart Next.js. Assign `publicMetadata.role` through Clerk administration. Lowercase `admin` can use admin, CMS and staff routes; lowercase `staff` can use staff routes; any authenticated user can use `/customer`; other users can browse the public site and fleet. The proxy and `/api/workspace` route both enforce roles server-side, and page layouts also call `requireRole`.

A development Clerk instance is now configured in the local `.env.local` (gitignored). The secret key was verified against `https://api.clerk.com/v1/instance` and `/v1/users`; `/sign-in/` renders the live Clerk sign-in component, `/admin/`, `/staff/`, `/cms/` and `/customer/` redirect unauthenticated visitors to Clerk sign-in with a `redirect_url`, and unauthenticated workspace writes return 401. **Live signed-in role routing is still unverified** because the development instance has no users yet: sign up a user in the instance and set `publicMetadata.role` to `admin` or `staff` (all other users are `customer`) to exercise those portals. Isolated test identities remain accepted only by the dedicated test server (`NODE_ENV=development`, `YP_TEST_RUN`, `YP_SESSION_*`, blank Clerk keys), never in a normal server or production build. Production use requires production Clerk keys and assigned roles.

## Remaining limitations

- Exact 1:1 parity with the reference site cannot be certified from its empty booking records.
- Zoho was verified only against fixtures and the disconnected state. Live Zoho organization access is untested.
- Payments are simulated. Chat works inside the shared workspace. There is no payment gateway, outbound messaging or background job worker.
- Live Clerk authentication and role provisioning are unverified without credentials.
- Native Tauri execution was not re-tested in this pass; the web app build, API and browser workflows were.

The existing sandbox routes and inspirations remain in place. The separate theme sandbox uses Better Auth and its own configuration.
