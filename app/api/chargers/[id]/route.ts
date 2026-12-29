import { route } from "@/lib/api";
import { chargerStatusSchema } from "@/lib/validations/app";
import { deleteCharger, setChargerStatus } from "@/services/partner.service";

export const PATCH = route({ roles: ["partner"], body: chargerStatusSchema }, async ({ user, body, id }) => {
  await setChargerStatus(user.id, id, body.status);
  return { message: "Status updated." };
});
export const DELETE = route({ roles: ["partner"] }, async ({ user, id }) => {
  await deleteCharger(user.id, id);
  return { message: "Charger deleted." };
});
