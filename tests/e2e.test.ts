/** Runs against a running app (TEST_APP_URL) that uses the database in MONGODB_URI. */
import mongoose from "mongoose";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const BASE = process.env.TEST_APP_URL ?? "http://localhost:3000";
const password = "correct-horse-1";
const run = Date.now();
const address = (name: string) => `${name}.${run}@test.local`;
let ipCounter = 1;
const ip = () => `10.${run % 250}.0.${ipCounter++}`;

async function call(path: string, opts: { method?: string; body?: unknown; cookie?: string; origin?: string | null } = {}) {
  const headers: Record<string, string> = { "x-forwarded-for": ip() };
  if (opts.cookie) headers.cookie = opts.cookie;
  if (opts.origin !== null) headers.origin = opts.origin ?? BASE;
  if (opts.body) headers["content-type"] = "application/json";
  const res = await fetch(BASE + path, {
    method: opts.method ?? (opts.body ? "POST" : "GET"), headers, redirect: "manual",
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  const text = await res.text();
  let json: Record<string, unknown> = {};
  try { json = JSON.parse(text); } catch {}
  return { status: res.status, json, text, location: res.headers.get("location"), cookie: res.headers.get("set-cookie") };
}

const form = (email: string, accountType = "user") => ({
  name: "Test Person", email, phone: "+91 98765 43210", password, confirmPassword: password, accountType, acceptTerms: true,
});
const login = (email: string, pw = password) => call("/api/auth/login", { body: { email, password: pw, remember: false } });
const jar = (setCookie: string | null) => setCookie!.split(";")[0];

async function account(name: string, type = "user") {
  const email = address(name);
  const res = await call("/api/auth/register", { body: form(email, type) });
  expect(res.status).toBe(200);
  return { email, cookie: jar(res.cookie), setCookie: res.cookie! };
}

const db = () => mongoose.connection.db!;
beforeAll(async () => { await mongoose.connect(process.env.MONGODB_URI!); });
afterAll(async () => { await mongoose.disconnect(); });

describe("registration with email switched off", () => {
  it("signs the user in immediately, hashes the password and reports duplicates", async () => {
    const a = await account("new");
    expect((await call("/api/users/me", { cookie: a.cookie })).status).toBe(200);
    const user = await db().collection("users").findOne({ email: a.email });
    expect(user!.passwordHash).toMatch(/^\$argon2id\$/);
    expect((await call("/api/auth/register", { body: form(a.email) })).status).toBe(409);
    expect((await call("/api/auth/forgot-password", { body: { email: a.email } })).status).not.toBe(200);
  });

  it("refuses admin registration and extra fields", async () => {
    expect((await call("/api/auth/register", { body: form(address("evil"), "admin") })).status).toBe(400);
    expect((await call("/api/auth/register", { body: { ...form(address("evil2")), role: "admin" } })).status).toBe(400);
  });
});

describe("sessions and roles", () => {
  it("sets a protected cookie and keeps each role in its own area", async () => {
    const driver = await account("driver");
    const partner = await account("partner", "partner");
    expect(driver.setCookie).toMatch(/HttpOnly/i);
    expect(driver.setCookie).toMatch(/SameSite=lax/i);
    expect(driver.setCookie).not.toMatch(/Max-Age/i);

    expect((await call("/user/dashboard", { cookie: driver.cookie })).status).toBe(200);
    expect((await call("/partner/dashboard", { cookie: partner.cookie })).text).toContain("draft");
    for (const [cookie, path, home] of [
      [driver.cookie, "/admin/dashboard", "/user/dashboard"],
      [driver.cookie, "/partner/dashboard", "/user/dashboard"],
      [partner.cookie, "/user/profile", "/partner/dashboard"],
      [partner.cookie, "/admin/settings", "/partner/dashboard"],
    ]) {
      const res = await call(path, { cookie });
      // A redirect is either an HTTP 307 or, if streaming already started, a meta refresh.
      expect(res.location ?? res.text, `${path}`).toContain(home);
      expect(res.text).not.toContain("Overview");
    }
  });

  it("redirects guests and forged cookies to login", async () => {
    expect((await call("/admin/dashboard")).location).toContain("/login");
    const forged = await call("/admin/dashboard", { cookie: "evc_session=forged" });
    expect(forged.location ?? forged.text).toContain("/login");
    expect((await call("/api/users/me")).status).toBe(401);
  });

  it("lets an admin (promoted in the database) see the overview", async () => {
    const admin = await account("boss");
    await db().collection("users").updateOne({ email: admin.email }, { $set: { role: "admin" } });
    expect((await call("/admin/dashboard", { cookie: admin.cookie })).text).toContain("Pending verifications");
  });

  it("cannot change role through the profile API, and checks origin", async () => {
    const { cookie, email } = await account("profile");
    const body = { name: "Renamed Person", phone: "+91 91234 56789" };
    expect((await call("/api/users/me", { method: "PATCH", cookie, body: { ...body, role: "admin" } })).status).toBe(400);
    expect((await call("/api/users/me", { method: "PATCH", cookie, body, origin: "https://evil.example" })).status).toBe(403);
    expect((await call("/api/users/me", { method: "PATCH", cookie, body, origin: null })).status).toBe(403);
    expect((await call("/api/users/me", { method: "PATCH", cookie, body })).status).toBe(200);
    const user = await db().collection("users").findOne({ email });
    expect([user!.name, user!.role]).toEqual(["Renamed Person", "user"]);
  });

  it("ends the session on logout and on suspension", async () => {
    const a = await account("out");
    await call("/api/auth/logout", { method: "POST", cookie: a.cookie });
    expect((await call("/api/users/me", { cookie: a.cookie })).status).toBe(401);
    const b = await account("banned");
    await db().collection("users").updateOne({ email: b.email }, { $set: { status: "suspended" } });
    expect((await call("/api/users/me", { cookie: b.cookie })).status).toBe(401);
    expect((await login(b.email)).json.code).toBe("suspended");
  });
});

describe("passwords", () => {
  it("changes a password, keeping this device and signing out others", async () => {
    const a = await account("change");
    const other = jar((await login(a.email)).cookie);
    const body = { currentPassword: "wrong-password-1", password: "brand-new-pass-2", confirmPassword: "brand-new-pass-2" };
    expect((await call("/api/users/me/password", { cookie: a.cookie, body })).status).toBe(400);
    expect((await call("/api/users/me/password", { cookie: a.cookie, body: { ...body, currentPassword: password } })).status).toBe(200);
    expect((await call("/api/users/me", { cookie: a.cookie })).status).toBe(200);
    expect((await call("/api/users/me", { cookie: other })).status).toBe(401);
  });

  it("rate limits repeated wrong passwords for one email", async () => {
    const email = address("brute");
    const codes = [];
    for (let i = 0; i < 10; i++) codes.push((await login(email, "nope-nope-1")).status);
    expect(codes.slice(0, 8).every((c) => c === 401)).toBe(true);
    expect(codes).toContain(429);
  });
});

describe("public pages", () => {
  it.each(["/", "/about", "/how-it-works", "/contact", "/faq", "/privacy", "/terms", "/login", "/register", "/map", "/forgot-password", "/reset-password", "/verify-email"])(
    "%s loads", async (path) => { expect((await call(path)).status).toBe(200); });

  it("accepts a valid contact message and rejects an empty one", async () => {
    expect((await call("/api/contact", { body: { name: "Asha", email: "a@test.local", message: "Hello there, a question." } })).status).toBe(200);
    expect((await call("/api/contact", { body: { name: "", email: "x", message: "" } })).status).toBe(400);
  });
});

describe("full marketplace journey", () => {
  type A = Awaited<ReturnType<typeof account>>;
  let admin: A, partner: A, rival: A, driver: A, other: A;
  let partnerId = "", locationId = "", chargerId = "", bookingId = "";
  const patch = (path: string, who: A, body: unknown) => call(path, { method: "PATCH", cookie: who.cookie, body });
  // A spot far from the seed data so results are only ours.
  const lat = 20 + (run % 1000) / 500, lng = 78;
  const location = { name: `Test Plaza ${run}`, address: "1 Test Road", city: "Testpur", lat, lng, open24h: true, openTime: "08:00", closeTime: "22:00", parkingFee: 20, amenities: ["wifi"] };
  const day = new Date(Date.now() + 2 * 86400_000).toISOString().slice(0, 10);
  const booking = (extra = {}) => ({ chargerId, date: day, time: "12:00", duration: 60, idempotencyKey: `test-${Math.random()}-key`, ...extra });
  const oid = (v: string) => new mongoose.Types.ObjectId(v);

  beforeAll(async () => {
    admin = await account("jadmin");
    await db().collection("users").updateOne({ email: admin.email }, { $set: { role: "admin" } });
    partner = await account("jpartner", "partner");
    rival = await account("jrival", "partner");
    driver = await account("jdriver");
    other = await account("jother");
  });

  it("onboards and approves a partner, then publishes a location", async () => {
    expect((await call("/api/partners/locations", { cookie: partner.cookie, body: location })).status).toBe(403);
    const application = { businessName: `Test Hotel ${run}`, category: "hotel", address: "1 Test Road, Testpur" };
    expect((await patch("/api/partners/me", partner, application)).status).toBe(200);
    expect((await patch("/api/partners/me", rival, { ...application, businessName: "Rival" })).status).toBe(200);
    const found = await db().collection("partners").findOne({ businessName: application.businessName });
    partnerId = String(found!._id);
    const rivalRecord = await db().collection("partners").findOne({ businessName: "Rival" }, { sort: { _id: -1 } });
    expect((await patch(`/api/admin/partners/${partnerId}`, partner, { action: "approve" })).status).toBe(403);
    expect((await patch(`/api/admin/partners/${partnerId}`, admin, { action: "approve" })).status).toBe(200);
    expect((await patch(`/api/admin/partners/${rivalRecord!._id}`, admin, { action: "approve" })).status).toBe(200);

    const created = await call("/api/partners/locations", { cookie: partner.cookie, body: location });
    expect(created.status).toBe(200);
    locationId = created.json.id as string;
    expect((await patch(`/api/admin/locations/${locationId}`, admin, { action: "approve" })).status).toBe(409); // no charger yet
    const charger = { locationId, name: "T1", currentType: "DC", powerKw: 50, connectors: ["CCS2"], connectorCount: 2, pricePerKwh: 20, status: "available" };
    expect((await call("/api/chargers", { cookie: rival.cookie, body: charger })).status).toBe(404);
    expect((await call("/api/chargers", { cookie: partner.cookie, body: charger })).status).toBe(200);
    chargerId = String((await db().collection("chargers").findOne({ locationId: oid(locationId) }))!._id);

    const nearby = () => call(`/api/stations/nearby?lat=${lat}&lng=${lng}&radius=2`).then((r) => r.json.stations as { id: string; availability: string }[]);
    expect((await nearby()).some((s) => s.id === locationId)).toBe(false);
    expect((await patch(`/api/admin/locations/${locationId}`, admin, { action: "approve" })).status).toBe(200);
    expect((await nearby()).find((s) => s.id === locationId)?.availability).toBe("available");
    const searched = await call(`/api/stations/nearby?lat=0&lng=0&q=${encodeURIComponent(location.name)}`);
    expect((searched.json.stations as unknown[]).length).toBe(1);
    expect((await patch(`/api/partners/locations/${locationId}`, rival, location)).status).toBe(404);
  });

  it("never double books, even with simultaneous requests", async () => {
    const results = await Promise.all(Array.from({ length: 6 }, (_, i) => call("/api/bookings", { cookie: (i % 2 ? driver : other).cookie, body: booking() })));
    const codes = results.map((r) => r.status).sort();
    expect(codes).toEqual([201, 201, 409, 409, 409, 409]); // two connectors
    expect(await db().collection("bookingslots").countDocuments({ chargerId: oid(chargerId) })).toBe(4);
    expect((await call("/api/bookings", { cookie: driver.cookie, body: booking({ time: "12:30" }) })).status).toBe(409);
    const same = booking({ time: "15:00" });
    const first = await call("/api/bookings", { cookie: driver.cookie, body: same });
    const retry = await call("/api/bookings", { cookie: driver.cookie, body: same });
    expect(retry.json.reference).toBe(first.json.reference);
    bookingId = (first.json.redirect as string).split("/").pop()!;
  });

  it("keeps bookings private and moves them only through valid states", async () => {
    const url = `/api/bookings/${bookingId}`;
    expect((await patch(url, other, { action: "cancel" })).status).toBe(404);
    expect((await patch(url, rival, { action: "confirm" })).status).toBe(404);
    expect((await patch(url, driver, { action: "confirm" })).status).toBe(403);
    expect((await patch(url, partner, { action: "complete" })).status).toBe(409);
    expect((await patch(url, partner, { action: "confirm" })).status).toBe(200);
    const stored = await db().collection("bookings").findOne({ _id: oid(bookingId) });
    expect((await patch(url, partner, { action: "check_in", code: "WRONG1" })).status).toBe(400);
    expect((await patch(url, partner, { action: "check_in", code: stored!.checkInCode })).status).toBe(409); // not the booking day
    await db().collection("bookings").updateOne({ _id: stored!._id }, { $set: { start: new Date() } });
    expect((await patch(url, partner, { action: "check_in", code: stored!.checkInCode })).status).toBe(200);
    expect((await patch(url, partner, { action: "complete", energyKwh: 10 })).status).toBe(200);
    const done = await db().collection("bookings").findOne({ _id: stored!._id });
    expect([done!.finalAmount, done!.commission]).toEqual([220, 22]);
    expect((await call("/api/reviews", { cookie: other.cookie, body: { bookingId, rating: 5 } })).status).toBe(409);
    expect((await call("/api/reviews", { cookie: driver.cookie, body: { bookingId, rating: 4 } })).status).toBe(200);
    expect((await call("/api/reviews", { cookie: driver.cookie, body: { bookingId, rating: 4 } })).status).toBe(409);
  });

  it("handles vehicles, favourites and support", async () => {
    const vehicle = { type: "4-wheeler", brand: "Tata", model: "Test", connectors: ["Type 2"] };
    expect((await call("/api/users/vehicles", { cookie: driver.cookie, body: vehicle })).status).toBe(200);
    const id = String((await db().collection("vehicles").findOne({ model: "Test" }, { sort: { _id: -1 } }))!._id);
    expect((await call("/api/bookings", { cookie: driver.cookie, body: booking({ time: "18:00", vehicleId: id }) })).status).toBe(400); // wrong connector
    expect((await call(`/api/users/vehicles/${id}`, { method: "DELETE", cookie: other.cookie })).status).toBe(404);
    expect((await call(`/api/users/vehicles/${id}`, { method: "DELETE", cookie: driver.cookie })).status).toBe(200);
    expect((await call(`/api/users/favourites/${locationId}`, { method: "POST", cookie: driver.cookie })).status).toBe(200);
    expect((await call("/api/support", { cookie: driver.cookie, body: { subject: "Help me", message: "Something happened" } })).status).toBe(200);
    const ticket = await db().collection("supporttickets").findOne({ subject: "Help me" }, { sort: { _id: -1 } });
    expect((await patch(`/api/support/${ticket!._id}`, other, { message: "hi" })).status).toBe(404);
    expect((await patch(`/api/support/${ticket!._id}`, admin, { message: "We are on it" })).status).toBe(200);
    expect((await call("/user/notifications", { cookie: driver.cookie })).text).toContain("Support replied");
  });

  it("exports only the caller's bookings and renders every screen", async () => {
    expect((await call("/api/export", { cookie: partner.cookie })).text).toContain(location.name);
    expect((await call("/api/export", { cookie: rival.cookie })).text).not.toContain(location.name);
    expect((await call("/api/export", { cookie: driver.cookie })).status).toBe(403);
    const pages: [A, string[]][] = [
      [driver, ["dashboard", "map", "trip", "bookings", `bookings/${bookingId}`, `stations/${locationId}`, "vehicles", "favourites", "notifications", "support", "profile"].map((p) => `/user/${p}`)],
      [partner, ["dashboard", "onboarding", "locations", "locations/add", `locations/${locationId}`, "chargers", "chargers/add", "bookings", "earnings", "analytics", "reviews", "notifications", "support", "settings"].map((p) => `/partner/${p}`)],
      [admin, ["dashboard", "users", "partners", "locations", "bookings", "reviews", "support", "announcements", "audit-logs", "notifications", "settings"].map((p) => `/admin/${p}`)],
    ];
    for (const [who, paths] of pages) for (const path of paths) {
      const res = await call(path, { cookie: who.cookie });
      expect(res.status, path).toBe(200);
      expect(res.text, path).not.toContain("Something went wrong");
    }
  });

  it("lets the admin manage users, with an audit trail", async () => {
    const id = String((await db().collection("users").findOne({ email: other.email }))!._id);
    const reset = await patch(`/api/admin/users/${id}`, admin, { action: "reset_password" });
    const temporary = String(reset.json.message).split(" ")[2];
    expect((await login(other.email, temporary)).status).toBe(200);
    expect((await patch(`/api/admin/users/${id}`, admin, { action: "suspend" })).status).toBe(200);
    expect((await login(other.email, temporary)).status).toBe(403);
    expect((await call("/api/admin/announcements", { cookie: admin.cookie, body: { audience: "user", title: "Hello all", body: "Test announcement" } })).status).toBe(200);
    expect(await db().collection("auditlogs").countDocuments({ target: other.email })).toBe(2);
  });
});
