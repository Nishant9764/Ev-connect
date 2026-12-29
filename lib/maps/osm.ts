// Free OpenStreetMap services. Their public servers have strict usage limits; use a paid or
// self-hosted provider before real traffic. https://operations.osmfoundation.org/policies/
import { AppError } from "@/lib/errors";
import { km } from "@/lib/format";

export type Place = { label: string; lat: number; lng: number };

// Offline fallbacks so a demo still works if the search service is unreachable.
const known: Place[] = [
  ["Bengaluru", 12.9716, 77.5946], ["Mysuru", 12.2958, 76.6394], ["Ramanagara", 12.7209, 77.2799], ["Mandya", 12.5223, 76.8954],
  ["Hyderabad", 17.385, 78.4867], ["Chennai", 13.0827, 80.2707],
].map(([label, lat, lng]) => ({ label, lat, lng }) as Place);

const cache = new Map<string, Place[]>();

async function get(url: string) {
  const res = await fetch(url, { headers: { "User-Agent": "ev-connect-demo/0.2" }, signal: AbortSignal.timeout(6000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export async function geocode(q: string): Promise<Place[]> {
  const key = q.toLowerCase();
  const local = known.filter((p) => p.label.toLowerCase() === key);
  if (local.length) return local;
  if (cache.has(key)) return cache.get(key)!;
  try {
    const rows = (await get(`https://nominatim.openstreetmap.org/search?format=json&limit=5&countrycodes=in&q=${encodeURIComponent(q)}`)) as
      { display_name: string; lat: string; lon: string }[];
    const places = rows.map((r) => ({ label: r.display_name, lat: Number(r.lat), lng: Number(r.lon) }));
    if (cache.size > 500) cache.clear();
    cache.set(key, places);
    return places;
  } catch {
    throw new AppError(503, "Place search is unavailable right now. Try a major city name.", "geocode_down");
  }
}

export async function drivingRoute(from: [number, number], to: [number, number]) {
  try {
    const data = await get(`https://router.project-osrm.org/route/v1/driving/${from.join(",")};${to.join(",")}?overview=full&geometries=geojson`);
    const route = data.routes[0];
    return { line: route.geometry.coordinates as [number, number][], distanceKm: route.distance / 1000, approximate: false };
  } catch {
    // Straight line, clearly flagged to the driver as approximate.
    const line = Array.from({ length: 101 }, (_, i) => [from[0] + ((to[0] - from[0]) * i) / 100, from[1] + ((to[1] - from[1]) * i) / 100] as [number, number]);
    return { line, distanceKm: km(from, to), approximate: true };
  }
}
