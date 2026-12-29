# EV CONNECT (demo build)

EV charging marketplace: Next.js 16, TypeScript, Tailwind 4, MongoDB, Leaflet with OpenStreetMap.

## Run the demo
You need Node.js 20.19 or newer and an internet connection. You do **not** need to install MongoDB.

```bash
npm install
npm run demo          # open http://localhost:3000
```
The first run downloads a local MongoDB, creates `.env`, loads demo data and starts the app. Stop it with Ctrl+C.

**The day of your presentation, run `npm run demo:reset`** so the sample bookings are dated today. It erases anything you added in the demo database.

## Logins
On the login page use the **Driver / Partner / Admin** demo buttons, or type:

| Who | Email | Password |
|---|---|---|
| Admin | admin@demo.evconnect.test | EvDemo@2026 |
| Driver | driver1@demo.evconnect.test | EvDemo@2026 |
| Partner (approved) | greenstay@demo.evconnect.test | EvDemo@2026 |
| Partner (waiting for approval) | newhotel@demo.evconnect.test | EvDemo@2026 |

Use two different browsers (or one normal and one private window) to show two roles side by side.

## 10-minute demo script
1. **Home and map** (no login): `/map`. Search "Mysuru", filter by connector, click a pin.
2. **Driver:** Trip planner, Bengaluru to Mysuru. Open a station, book a slot, show the pending booking.
3. **Partner (greenstay):** book at a Green Stay station in step 2. Confirm it here. For check-in use a booking dated today: the driver's booking page shows the code. Check in, then Complete with the kWh.
4. **Driver:** see the amount to pay, then rate the visit.
5. **Partner:** Earnings (download the CSV) and Analytics.
6. **Admin:** approve Lakeview Inn, approve the pending Whitefield location, show Users, Support, Announce and Audit log.

## How people reach each other
| From | To | Where |
|---|---|---|
| Driver or partner | Admin | Support page |
| Website visitor | Admin | Contact page (arrives in the admin Support inbox with their email) |
| Admin | One person | Users, then Message (in-app notification) |
| Admin | All drivers or partners | Announce |
| Admin | Phone or email | Contact links on Users and Partners |
| Partner | Customer | Phone number on each booking |

## Switched off or not included
- **Email verification and Resend are commented out.** New accounts work immediately. A forgotten password is reset by the admin (Users, then Reset password). To restore: uncomment `lib/email/send.ts`, `services/auth.service.ts`, the pages under `app/(auth)`, the forms in `components/forms/auth-forms.tsx`, and rename the `route.disabled.ts` files to `route.ts`.
- **No online payments** (customers pay at the location), OTP or Google login, photo and document uploads, partner staff accounts, waiting queue, coupons, or smart-charger (OCPP) links.
- **Availability is not live.** It comes from the status partners set and from bookings.

## Map services
Map tiles, place search (Nominatim) and driving routes (OSRM) use free public OpenStreetMap servers. They are fine for a demo, have strict usage limits and need internet. If routing is unreachable, the trip planner shows a straight line and says so. Use a paid or self-hosted provider for real traffic.

## Putting it online
Use MongoDB Atlas and a Node host such as Vercel. Set `MONGODB_URI`, a new random `AUTH_SECRET` and `APP_URL` (your exact site address). Do **not** set `DEMO_MODE`, and do not run the seed script: the demo password above is public. Create your admin by registering normally, then changing that user's `role` to `admin` in Atlas. The privacy and terms pages need legal review.

## Developer checks
```bash
npm run typecheck && npm run lint && npm run build
# with the demo running, in a second terminal (writes test data):
node --env-file=.env node_modules/vitest/vitest.mjs run
```
