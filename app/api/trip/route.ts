import { z } from "zod";
import { route } from "@/lib/api";
import { AppError } from "@/lib/errors";
import { drivingRoute, geocode } from "@/lib/maps/osm";
import { stationsAlongRoute } from "@/services/station.service";

const schema = z.strictObject({
  from: z.string().trim().min(2, "Enter a start").max(120), to: z.string().trim().min(2, "Enter a destination").max(120),
  rangeKm: z.number().min(20).max(1000), battery: z.number().min(1).max(100), reserve: z.number().min(0).max(50),
});

export const POST = route({ roles: ["user"], body: schema, limit: [20, 60] }, async ({ body }) => {
  const [a] = await geocode(body.from), [b] = await geocode(body.to);
  if (!a) throw new AppError(404, "Could not find the starting point.", "not_found");
  if (!b) throw new AppError(404, "Could not find the destination.", "not_found");
  const path = await drivingRoute([a.lng, a.lat], [b.lng, b.lat]);
  const reachKm = Math.max(0, Math.round((body.rangeKm * (body.battery - body.reserve)) / 100));
  return { from: a, to: b, distanceKm: Math.round(path.distanceKm), approximate: path.approximate, line: path.line, reachKm,
    stations: await stationsAlongRoute(path.line, 5) };
});
