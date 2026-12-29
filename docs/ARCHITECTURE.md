# EV CONNECT: architecture

## 1. Product architecture

One Next.js (App Router) application serving the public site, three role areas and the JSON API, backed by MongoDB.

```
Browser
  │  pages (Server Components) + forms (Client Components)
  ▼
proxy.ts            cheap redirect when there is no session cookie (not a security boundary)
  ▼
app/**/page.tsx     requireRole() on every protected page
app/api/**          route() wrapper: origin check, auth, role, Zod validation, errors
  ▼
services/*          business rules (the only layer that writes data)
  ▼
models/* (Mongoose) → MongoDB (replica set)

External: Resend (email), Google Maps/Places/Routes, Cloudinary, Razorpay (later)
```

Rules:
- Pages and route handlers stay thin. Business rules live in `services/`.
- Authorisation is decided on the server from the session's user record, never from request data.
- Integrations sit behind a module in `lib/` so they can be replaced or faked in development.
- Smart chargers: a future `lib/chargers/provider.ts` interface (`getStatus`, `start`, `stop`) with a `manual` implementation first and OCPP-backed ones later. Every status carries `source` and `updatedAt`, so the UI never calls a manually set status "live".

## 2. Folder structure

```
app/
  (public)/        landing, about, how-it-works, contact, faq, privacy, terms
  (auth)/          login, register, forgot-password, reset-password, verify-email
  user/  partner/  admin/
  api/             auth/*, users/*, contact
components/        ui/ (design system), forms/, layouts/
lib/               auth/, db/, email/, validations/, utils/
models/            Mongoose schemas
services/          auth, user
emails/            transactional templates
scripts/           seed.ts, local-db.mjs
tests/
proxy.ts
```
Added by later phases: `components/{maps,stations,bookings,partner,admin}`, `lib/{maps,storage,permissions,chargers}`, `hooks/`, `types/`.

## 3. Database model design

Built now: `User`, `Session`, `EmailVerificationToken`, `PasswordResetToken`, `Partner` (status only), `RateLimit`.

| Collection | Key fields | Indexes | Phase |
|---|---|---|---|
| User | name, email, phone, passwordHash, role, status, emailVerifiedAt | unique email | 2 |
| Session | tokenHash, userId, expiresAt | unique tokenHash; userId; TTL expiresAt | 2 |
| EmailVerificationToken / PasswordResetToken | tokenHash, userId, expiresAt | unique tokenHash; userId; TTL | 2 |
| Partner | ownerId, businessName, category, status (draft, submitted, under_review, approved, rejected, suspended), rejectionReason | unique ownerId; status | 2 / 4 |
| RateLimit | _id (key), count, expiresAt | TTL | 2 |
| Vehicle | userId, type, brand, model, registration, batteryKwh, connectorTypes[] | userId | 3 |
| Favourite | userId, locationId | unique (userId, locationId) | 3 |
| PartnerLocation | partnerId, publicId, address, geo (GeoJSON Point), hours, amenities[], images[], status | 2dsphere geo; partnerId; unique publicId | 4 |
| ChargingStation | locationId, partnerId, name, geo (copied from location), status | 2dsphere geo; (status, locationId) | 4 |
| Charger | stationId, partnerId, currentType AC/DC, powerKw, status, statusSource, statusUpdatedAt | stationId; partnerId | 4 |
| Connector | chargerId, stationId, type, pricing (embedded), status | chargerId; (stationId, type) | 4 |
| Booking | reference, userId, partnerId, connectorId, start, end, status, priceSnapshot, holdExpiresAt, idempotencyKey | unique reference; unique (userId, idempotencyKey); (partnerId, start); (userId, start) | 6 |
| BookingSlot | connectorId, slotStart, bookingId, expiresAt? | **unique (connectorId, slotStart)**; TTL expiresAt | 6 |

Combined or deferred compared with the brief's list: pricing is embedded in Connector (read together), booking status history and check-in are embedded in Booking, Commission is a settings document with a snapshot on each booking. PartnerMember, PartnerDocument, PartnerContract (4), Review, SupportTicket, UserNotification, Coupon, AuditLog (5 onwards), Payment, Refund, Settlement, Invoice (7) get their own collections.

### Preventing double bookings (Phase 6)
Time is divided into fixed slots (15 minutes). Creating a booking inserts one `BookingSlot` per slot in the same transaction as the `Booking`. The unique index makes two overlapping requests collide: one commits, the other receives a conflict. A hold sets `expiresAt`; confirming removes it; cancelling deletes the slots. Because TTL deletion lags, the transaction first deletes expired holds for the requested slots. An idempotency key makes a retried request return the original booking.

## 4. Authentication flow

Custom email and password, database sessions.

1. **Register**: validate → rate limit → hash (Argon2id) → create User (and Partner draft) → email a verification link (24 h). The response is the same whether or not the email already exists; an existing owner is emailed instead.
2. **Verify**: the link opens a page with a button that POSTs the token, so mail scanners that pre-open links do not consume it. The token is single use.
3. **Login**: rate limit by IP and by email → verify password (dummy hash for unknown emails) → check status and verification → create session → `HttpOnly; SameSite=Lax; Secure` (production) cookie. "Remember me" gives 30 days, otherwise the cookie ends with the browser session and the server expires it after 12 hours.
4. **Each request**: cookie → SHA-256 → session → user. Suspended users are refused.
5. **Forgot / reset**: same response for any email; 1 h single-use token; a reset deletes all sessions.
6. **Password change**: needs the current password; signs out other devices.
7. **Logout**: deletes the session record and cookie.

Only token hashes are stored. CSRF: SameSite=Lax plus an Origin check on every state-changing request.

## 5. Permission matrix

O = own records only.

| Capability | Guest | User | Partner | Admin |
|---|---|---|---|---|
| Browse stations, map, search | view | yes | yes | yes |
| Own profile and password | – | O | O | O |
| Vehicles, favourites | – | O | – | – |
| Create booking | – | O | – | – |
| View / cancel booking | – | O | O (their locations; confirm, reject) | all |
| Locations, chargers, pricing | – | – | O (approved partners publish) | all |
| Partner documents | – | – | O | view |
| Approve, reject, suspend | – | – | – | yes |
| Commission, policies, audit log | – | – | – | yes |

Admins cannot be created through registration. Partner staff (`PartnerMember`) will get a subset of partner permissions; this is not a fourth primary role.

## 6. UI design system

- Colours: electric green `#0a7d4b` (actions; passes AA contrast with white), bright green `#2ee68a` (accents on navy only), navy `#0b1f3a`, background `#f6f8f7`, text `#1d232b`, plus danger, warning, info and neutral status colours. Tokens live in `app/globals.css`.
- Type: Manrope, self-hosted.
- Shape: 10px controls, 16px cards, subtle shadow.
- Components (shadcn-style, in `components/ui`): Button, Input, Select, Field, Checkbox, Card, Badge, Alert, ConfirmDialog, Toaster, Skeleton, EmptyState, error boundary. Table, Pagination, Tabs and Dropdown arrive with the first screen that needs them.
- All three role areas share one `AppShell`.
- Mobile first; visible focus rings; labelled fields with errors linked by `aria-describedby`.

## 7. Roadmap

| Area | State |
|---|---|
| Foundation, sessions, roles | done |
| Email verification and email reset | built, commented out |
| Driver: vehicles, map, search, filters, trip planner, favourites, reviews | done |
| Partner: application, locations, chargers, availability, bookings, earnings, analytics | done |
| Admin: approvals, users, bookings, reviews, support, announcements, settings, audit log | done |
| Booking engine with 30-minute slot locking and code check-in | done |
| Uploads, online payments and settlements, staff accounts, OCPP/OCPI, queue | not started |
| Deployment | not started |

## 8. Changes from the original design
- A location is what drivers see as a station; there is no separate ChargingStation collection.
- Chargers hold their connector types and count; there is no separate Connector collection.
- Slots are 30 minutes. Connector compatibility is checked per charger.
- Times are India Standard Time only.
- Sections 1 to 6 above describe the original plan; where they differ, this section and the code are correct.
