import { route } from "@/lib/api";
import { AppError } from "@/lib/errors";
import { geocode } from "@/lib/maps/osm";

export const GET = route({ limit: [30, 60] }, async ({ req }) => {
  const q = req.nextUrl.searchParams.get("q")?.trim().slice(0, 120);
  if (!q) throw new AppError(400, "Type a place to search.", "validation");
  return { places: await geocode(q) };
});
