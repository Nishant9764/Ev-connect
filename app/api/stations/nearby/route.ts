import { z } from "zod";
import { route } from "@/lib/api";
import { AppError } from "@/lib/errors";
import { nearbyStations, searchStations } from "@/services/station.service";

const query = z.object({
  lat: z.coerce.number().min(-90).max(90), lng: z.coerce.number().min(-180).max(180),
  radius: z.coerce.number().min(1).max(500).default(25), q: z.string().trim().max(80).optional(),
});

export const GET = route({ limit: [120, 60] }, async ({ req }) => {
  const parsed = query.safeParse(Object.fromEntries(req.nextUrl.searchParams));
  if (!parsed.success) throw new AppError(400, "Invalid search.", "validation");
  const { lat, lng, radius, q } = parsed.data;
  return { stations: q ? await searchStations(q) : await nearbyStations(lat, lng, radius) };
});
