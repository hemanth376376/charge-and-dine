# Charge & Dine

A responsive EV-station food-ordering application built with Next.js App Router, TypeScript, Tailwind CSS, shadcn-style primitives, React Three Fiber, Leaflet, QRCode, Lucide, and Supabase.

## Run locally

Requirements: Node.js 20.9+ and npm.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). No credentials are needed: the app starts in **Demo mode**, seeds sample station/vendor/menu/order data, and persists changes in browser `localStorage` (including across tabs in the same browser). Menu prices and order totals are shown in Indian rupees (₹).

Try the full order workflow:

1. Scan a bay’s QR on the landing page, or choose **Simulate scan** on its QR card. The customer page opens with that station and parking spot selected.
2. Choose **Order from the café** or **Order from a restaurant** to reveal its menu. Enter the vehicle registration, add food, and place the order.
3. Keep the customer page open to follow the order timeline and see the six-digit handoff code.
4. Open the **Team access** menu and choose **Vendor dashboard**. Select the assigned vendor, accept the order, advance it through preparation and delivery, then verify the customer's code.
5. Open **Admin dashboard** to confirm the order status and review network totals, partner performance, QR links, parking occupancy, and the 5 km map.

The admin parking page can generate SVG QR codes, print all spot cards, or simulate a scan. QR links preselect the station and bay. Demo orders are included in several workflow stages.

## Supabase setup (optional)

1. Create a Supabase project and open its SQL Editor.
2. Run `supabase/schema.sql`, then `supabase/seed.sql`.
3. Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` from the project’s API settings.
4. Restart the dev server. The app reads menu, vendor, parking, and order records from Supabase; it subscribes to order, line-item, and status-history changes with Supabase Realtime.

The supplied schema uses intentionally permissive anonymous policies so the unauthenticated demo workflow can be tried across devices. **Do not use these policies with real customer data.** Before production, add Supabase Auth and vendor/customer roles, replace the demo policies in `schema.sql` with least-privilege row-level security, validate OTPs and order transitions in server-side functions, and protect secrets. Only the Supabase anon/publishable key belongs in `NEXT_PUBLIC_*`; never expose a service-role key in the browser.

The local demo does not simulate cross-device networking. For real-time cross-device updates, configure Supabase and enable its Realtime publication for the tables in the schema.

## Deploy to Vercel

This is a standard Next.js app. Vercel detects the framework automatically; keep the default build settings and leave the Output Directory unset. A `vercel.json` file is not needed.

### Deploy this folder with the Vercel CLI

From the project root, run:

```bash
npx vercel
```

Sign in when prompted and link this folder to a new or existing Vercel project. For a production deployment, run:

```bash
npx vercel --prod
```

### Deploy through GitHub

Push this branch to the renamed repository, then import `hemanth376376/charge-and-dine` from the Vercel dashboard:

```bash
git push -u origin HEAD
```

Keep the detected Next.js framework, project root, and build command defaults.

### Environment variables

- **Demo mode:** no environment variables are required. The demo stores orders in each customer's browser, so it does not sync between devices.
- **Supabase mode:** add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in the Vercel project’s Environment Variables for the environments you deploy, then redeploy. Run `supabase/schema.sql` and `supabase/seed.sql` in the Supabase project first.

Only the Supabase anon/publishable key belongs in `NEXT_PUBLIC_*`; never add a service-role key. The included anonymous Supabase policies are for trying the demo flow only—secure the schema with authentication and least-privilege row-level security before using real customer data.

## Routes

- `/` — 3D landing page and dashboard entry points
- `/customer` — customer details, menus, radius map, cart, checkout, OTP, and order tracking
- `/customer?station=station-riverfront&spot=A01` — QR landing for a specific spot
- `/vendor` — vendor-specific order inbox, workflow actions, OTP verification, and daily sales
- `/admin` — overview, order search/history/cancellation, partner and menu management, QR parking, and live map

## Checks

```bash
npm run lint
npm run build
```
