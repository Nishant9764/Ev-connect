import mongoose from "mongoose";
import { connectDb } from "@/lib/db/connect";
import { hashPassword } from "@/lib/auth/crypto";
import { User } from "@/models/User";
import { Partner } from "@/models/Partner";
import { Location } from "@/models/Location";
import { Charger } from "@/models/Charger";
import { Booking, BookingSlot } from "@/models/Booking";
import { Notification, Review, Ticket, Vehicle } from "@/models/misc";
import { refreshRating } from "@/services/driver.service";
import type { Role } from "@/lib/constants";

if (process.env.NODE_ENV === "production")
  throw new Error("Demo seeding is disabled in production.");
const password = process.env.SEED_PASSWORD;
if (!password || password.length < 10)
  throw new Error("Set SEED_PASSWORD (10+ characters) in .env first.");

const accounts: {
  email: string;
  name: string;
  role: Role;
  business?: [string, string, "approved" | "submitted"];
}[] = [
  { email: "admin@demo.evconnect.test", name: "Demo Admin", role: "admin" },
  ...[1, 2, 3].map((n) => ({
    email: `driver${n}@demo.evconnect.test`,
    name: `Demo Driver ${n}`,
    role: "user" as const,
  })),
  {
    email: "greenstay@demo.evconnect.test",
    name: "Demo Owner 1",
    role: "partner",
    business: ["Green Stay Hotel (Demo)", "hotel", "approved"],
  },
  {
    email: "chargecafe@demo.evconnect.test",
    name: "Demo Owner 2",
    role: "partner",
    business: ["Charge Cafe (Demo)", "cafe", "approved"],
  },
  {
    email: "parkinghub@demo.evconnect.test",
    name: "Demo Owner 3",
    role: "partner",
    business: ["EV Parking Hub (Demo)", "parking", "approved"],
  },
  {
    email: "highway@demo.evconnect.test",
    name: "Demo Owner 4",
    role: "partner",
    business: ["Highway Retreat (Demo)", "resort", "approved"],
  },
  {
    email: "newhotel@demo.evconnect.test",
    name: "Demo Owner 5",
    role: "partner",
    business: ["Lakeview Inn (Demo)", "hotel", "submitted"],
  },
];

await connectDb();
await Promise.all([
  User.init(),
  Location.init(),
  Booking.init(),
  BookingSlot.init(),
  Review.init(),
]);
const passwordHash = await hashPassword(password);
const users: Record<string, string> = {};
const partners: Record<string, string> = {};
for (const account of accounts) {
  // Upsert by email: no duplicates, and demo passwords are reset to SEED_PASSWORD on every run.
  const user = await User.findOneAndUpdate(
    { email: account.email },
    {
      $set: { passwordHash, status: "active" },
      $setOnInsert: {
        name: account.name,
        role: account.role,
        phone: "+91 90000 00000",
        emailVerifiedAt: new Date(),
        termsAcceptedAt: new Date(),
      },
    },
    { upsert: true, returnDocument: "after" },
  );
  const key = account.email.split("@")[0];
  users[key] = String(user!._id);
  if (account.business) {
    const partner = await Partner.findOneAndUpdate(
      { ownerId: user!._id },
      {
        $setOnInsert: {
          businessName: account.business[0],
          category: account.business[1],
          status: account.business[2],
          address: "Demo address, Karnataka",
          description: "Demo data.",
        },
      },
      { upsert: true, returnDocument: "after" },
    );
    partners[key] = String(partner!._id);
  }
}

if (!(await Location.exists({}))) {
  // [partner, name, city, address, lat, lng, chargers: [name, AC|DC, kW, connector, count, price]]
  const sites = [
    [
      "greenstay",
      "Green Stay Indiranagar",
      "Bengaluru",
      "100 Feet Road, Indiranagar",
      12.9719,
      77.6412,
      [
        ["Bay A", "DC", 60, "CCS2", 2, 22],
        ["Bay B", "AC", 7.4, "Type 2", 2, 14],
      ],
    ],
    [
      "chargecafe",
      "Charge Cafe Koramangala",
      "Bengaluru",
      "80 Feet Road, Koramangala",
      12.9352,
      77.6245,
      [
        ["Cafe charger", "AC", 22, "Type 2", 1, 16],
        ["Scooter point", "AC", 3.3, "15A socket (LEV)", 4, 10],
      ],
    ],
    [
      "parkinghub",
      "EV Parking Hub MG Road",
      "Bengaluru",
      "MG Road parking complex",
      12.9756,
      77.6066,
      [["Hub DC", "DC", 120, "CCS2", 4, 25]],
    ],
    [
      "highway",
      "Highway Retreat Ramanagara",
      "Ramanagara",
      "Bengaluru-Mysuru Highway",
      12.7159,
      77.2813,
      [["Highway DC", "DC", 60, "CCS2", 2, 23]],
    ],
    [
      "highway",
      "Highway Retreat Mandya",
      "Mandya",
      "Bengaluru-Mysuru Highway, near Mandya",
      12.5218,
      76.897,
      [
        ["DC 30", "DC", 30, "CCS2", 1, 21],
        ["AC bay", "AC", 22, "Type 2", 2, 15],
      ],
    ],
    [
      "greenstay",
      "Green Stay Mysuru",
      "Mysuru",
      "Vinoba Road, Mysuru",
      12.3106,
      76.6393,
      [["Hotel AC", "AC", 22, "Type 2", 3, 15]],
    ],
  ] as const;
  const locations = [];
  for (const [owner, name, city, address, lat, lng, chargers] of sites) {
    const location = await Location.create({
      partnerId: partners[owner],
      name: `${name} (Demo)`,
      city,
      address,
      geo: { type: "Point", coordinates: [lng, lat] },
      open24h: owner !== "chargecafe",
      openTime: "07:00",
      closeTime: "23:00",
      parkingFee: owner === "parkinghub" ? 40 : 0,
      amenities:
        owner === "parkinghub"
          ? ["parking", "restroom"]
          : ["food", "restroom", "wifi"],
      status: "approved",
      approvedAt: new Date(),
      description: "Demo listing. Not a real charging point.",
    });
    const created = [];
    for (const [
      cName,
      currentType,
      powerKw,
      connector,
      connectorCount,
      pricePerKwh,
    ] of chargers) {
      created.push(
        await Charger.create({
          locationId: location._id,
          partnerId: location.partnerId,
          name: cName,
          currentType,
          powerKw,
          connectors: [connector],
          connectorCount,
          pricePerKwh,
        }),
      );
    }
    locations.push({ location, chargers: created });
  }
  // One location waiting for admin approval.
  const waiting = await Location.create({
    partnerId: partners.chargecafe,
    name: "Charge Cafe Whitefield (Demo)",
    city: "Bengaluru",
    address: "ITPL Main Road, Whitefield",
    geo: { type: "Point", coordinates: [77.7499, 12.9698] },
    status: "pending",
  });
  await Charger.create({
    locationId: waiting._id,
    partnerId: waiting.partnerId,
    name: "New AC",
    currentType: "AC",
    powerKw: 22,
    connectors: ["Type 2"],
    connectorCount: 2,
    pricePerKwh: 15,
  });

  const vehicle = await Vehicle.create({
    userId: users.driver1,
    type: "4-wheeler",
    brand: "Tata",
    model: "Nexon EV",
    batteryKwh: 40,
    connectors: ["CCS2", "Type 2"],
  });
  const slotMs = 30 * 60_000;
  const now = Math.floor(Date.now() / slotMs) * slotMs;
  // [site, hours from now, status, driver]
  const samples = [
    [0, -72, "completed", "driver1"],
    [0, -48, "completed", "driver2"],
    [3, -26, "completed", "driver1"],
    [2, -24, "completed", "driver3"],
    [0, 0, "confirmed", "driver1"],
    [0, 5, "pending", "driver2"],
  ] as const;
  let n = 0;
  for (const [site, hours, status, driver] of samples) {
    const { location, chargers } = locations[site];
    const charger = chargers[0];
    const start = new Date(now + hours * 3600_000),
      end = new Date(start.getTime() + 2 * slotMs);
    const amount = 20 * charger.pricePerKwh + location.parkingFee;
    const booking = await Booking.create({
      reference: `EVC-DEMO${++n}`,
      checkInCode: `DEMO0${n}`,
      userId: users[driver],
      partnerId: location.partnerId,
      locationId: location._id,
      chargerId: charger._id,
      vehicleId: driver === "driver1" ? vehicle._id : undefined,
      unit: 0,
      start,
      end,
      status,
      pricePerKwh: charger.pricePerKwh,
      parkingFee: location.parkingFee,
      estimatedKwh: 20,
      estimatedAmount: amount,
      commissionRate: 10,
      ...(status === "completed" && {
        energyKwh: 20,
        finalAmount: amount,
        commission: Math.round(amount * 10) / 100,
      }),
      idempotencyKey: `seed-${n}`,
      history: [{ status, at: new Date(), by: "Demo seed" }],
    });
    if (status !== "completed")
      await BookingSlot.insertMany(
        [0, 1].map((i) => ({
          chargerId: charger._id,
          unit: 0,
          slotStart: new Date(start.getTime() + i * slotMs),
          bookingId: booking._id,
        })),
      );
    if (status === "completed" && n !== 3) {
      await Review.create({
        bookingId: booking._id,
        userId: users[driver],
        locationId: location._id,
        rating: n === 2 ? 4 : 5,
        comment: "Demo review: charger worked and parking was easy.",
      });
      await refreshRating(location._id);
    }
  }
  await Ticket.create({
    userId: users.driver1,
    subject: "Demo: question about billing",
    messages: [
      {
        from: "user",
        name: "Demo Driver 1",
        text: "Where can I see what I paid?",
        at: new Date(),
      },
    ],
  });
  await Notification.create({
    userId: users.driver1,
    title: "Welcome to EV CONNECT",
    body: "This account holds demo data.",
  });
}
console.log(
  `Demo data is ready in database "${mongoose.connection.name}" on ${mongoose.connection.host}.`,
);
console.log(
  `Demo accounts use the SEED_PASSWORD from .env, for example admin@demo.evconnect.test`,
);
await mongoose.disconnect();
