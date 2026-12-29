import { route } from "@/lib/api";
import { locationSchema } from "@/lib/validations/app";
import { deactivateLocation, saveLocation } from "@/services/partner.service";

export const PATCH = route({ roles: ["partner"], body: locationSchema }, async ({ user, body, id }) => {
  await saveLocation(user.id, body, id);
  return { message: "Saved. The location is hidden until an admin re-approves it." };
});
export const DELETE = route({ roles: ["partner"] }, async ({ user, id }) => {
  await deactivateLocation(user.id, id);
  return { message: "Location deactivated." };
});
