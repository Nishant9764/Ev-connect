import { connectDb } from "@/lib/db/connect";
import { Location } from "@/models/Location";
import { Charger } from "@/models/Charger";
import { BookingSlot } from "@/models/Booking";
import { Partner } from "@/models/Partner";
import { km, istDate, istDay } from "@/lib/format";
import { SLOT_MINUTES } from "@/lib/constants";

export type Availability = "available" | "limited" | "occupied" | "offline" | "closed";

export type Station = {
  id: string; name: string; business: string; category: string; address: string; city: string;
  lat: number; lng: number; distanceKm?: number; rating: number; reviewCount: number;
  openHours: string; amenities: string[]; parkingFee: number; isNew: boolean;
  availability: Availability; freeNow: number; totalConnectors: number;
  connectors: string[]; maxKw: number; minPrice: number; types: string[];
};

type LocationRow = Record<string, never> & {
  _id: unknown; partnerId: unknown; name: string; address: string; city: string; geo: { coordinates: number[] };
  rating: number; reviewCount: number; open24h: boolean; openTime: string; closeTime: string;
  amenities: string[]; parkingFee: number; approvedAt?: Date; dist?: number;
};

export function isOpen(l: { open24h?: boolean | null; openTime?: string | null; closeTime?: string | null }, start: Date, end: Date) {
  if (l.open24h) return true;
  const day = istDay(start);
  return start >= istDate(day, l.openTime!) && end <= istDate(day, l.closeTime!);
}

/** Availability comes from partner-set charger status plus bookings. It is not charger telemetry. */
export async function toStations(rows: unknown[]): Promise<Station[]> {
  const locations = rows as LocationRow[];
  const ids = locations.map((l) => String(l._id));
  const slotMs = SLOT_MINUTES * 60_000;
  const slot = new Date(Math.floor(Date.now() / slotMs) * slotMs);
  const [chargers, partners] = await Promise.all([
    Charger.find({ locationId: { $in: ids } }).lean(),
    Partner.find({ _id: { $in: locations.map((l) => String(l.partnerId)) } }).lean(),
  ]);
  const busy = await BookingSlot.find({ chargerId: { $in: chargers.map((c) => c._id) }, slotStart: slot }).lean();
  return locations.map((l) => {
    const own = chargers.filter((c) => String(c.locationId) === String(l._id));
    const total = own.reduce((n, c) => n + c.connectorCount, 0);
    const working = own.filter((c) => c.status === "available");
    const free = working.reduce((n, c) => n + c.connectorCount - busy.filter((b) => String(b.chargerId) === String(c._id)).length, 0);
    const now = new Date();
    const availability: Availability = !working.length ? "offline"
      : !isOpen(l, now, now) ? "closed"
      : free <= 0 ? "occupied" : free * 2 <= total ? "limited" : "available";
    const partner = partners.find((p) => String(p._id) === String(l.partnerId));
    return {
      id: String(l._id), name: l.name, business: partner?.businessName ?? "", category: partner?.category ?? "other",
      address: l.address, city: l.city, lng: l.geo.coordinates[0], lat: l.geo.coordinates[1],
      distanceKm: l.dist === undefined ? undefined : Math.round(l.dist / 100) / 10,
      rating: l.rating, reviewCount: l.reviewCount,
      openHours: l.open24h ? "Open 24 hours" : `${l.openTime}–${l.closeTime}`,
      amenities: [...l.amenities], parkingFee: l.parkingFee,
      isNew: !!l.approvedAt && Date.now() - l.approvedAt.getTime() < 14 * 86400_000,
      availability, freeNow: availability === "offline" || availability === "closed" ? 0 : Math.max(free, 0), totalConnectors: total,
      connectors: [...new Set(own.flatMap((c) => c.connectors))],
      maxKw: Math.max(0, ...own.map((c) => c.powerKw)),
      minPrice: own.length ? Math.min(...own.map((c) => c.pricePerKwh)) : 0,
      types: [...new Set(own.map((c) => c.currentType))],
    };
  });
}

export async function nearbyStations(lat: number, lng: number, radiusKm: number) {
  await connectDb();
  await Location.init(); // $geoNear needs the 2dsphere index
  const rows = await Location.aggregate([
    { $geoNear: { near: { type: "Point", coordinates: [lng, lat] }, distanceField: "dist", maxDistance: radiusKm * 1000, query: { status: "approved" }, spherical: true } },
    { $limit: 200 },
  ]);
  return toStations(rows);
}

export async function searchStations(q: string) {
  await connectDb();
  const pattern = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
  const partners = await Partner.find({ businessName: pattern }, "_id").lean();
  const rows = await Location.find({
    status: "approved",
    $or: [{ name: pattern }, { city: pattern }, { address: pattern }, { partnerId: { $in: partners.map((p) => p._id) } }],
  }).limit(50).lean();
  return toStations(rows);
}

export async function stationsByIds(ids: unknown[]) {
  await connectDb();
  return toStations(await Location.find({ _id: { $in: ids }, status: "approved" }).lean());
}

/** Stations within `corridorKm` of a route given as [lng, lat] points, in travel order. */
export async function stationsAlongRoute(route: [number, number][], corridorKm: number) {
  await connectDb();
  const step = Math.max(1, Math.floor(route.length / 800));
  const points = route.filter((_, i) => i % step === 0 || i === route.length - 1);
  const travelled = [0];
  for (let i = 1; i < points.length; i++) travelled.push(travelled[i - 1] + km(points[i - 1], points[i]));
  const lngs = points.map((p) => p[0]), lats = points.map((p) => p[1]), pad = corridorKm / 100;
  const rows = await Location.find({
    status: "approved",
    geo: { $geoWithin: { $box: [[Math.min(...lngs) - pad, Math.min(...lats) - pad], [Math.max(...lngs) + pad, Math.max(...lats) + pad]] } },
  }).limit(300).lean();
  return (await toStations(rows)).flatMap((s) => {
    let best = Infinity, at = 0;
    points.forEach((p, i) => { const d = km(p, [s.lng, s.lat]); if (d < best) { best = d; at = travelled[i]; } });
    return best <= corridorKm ? [{ ...s, offRouteKm: Math.round(best * 10) / 10, atKm: Math.round(at) }] : [];
  }).sort((a, b) => a.atKm - b.atKm);
}
