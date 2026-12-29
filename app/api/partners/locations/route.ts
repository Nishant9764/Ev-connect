import { route } from "@/lib/api";
import { locationSchema } from "@/lib/validations/app";
import { saveLocation } from "@/services/partner.service";

export const POST = route({ roles: ["partner"], body: locationSchema }, async ({ user, body }) => {
  const location = await saveLocation(user.id, body);
  return { message: "Location saved. Now add a charger.", redirect: `/partner/locations/${location._id}`, id: String(location._id) };
});
