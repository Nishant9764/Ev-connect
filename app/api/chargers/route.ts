import { route } from "@/lib/api";
import { chargerSchema } from "@/lib/validations/app";
import { saveCharger } from "@/services/partner.service";

export const POST = route({ roles: ["partner"], body: chargerSchema }, async ({ user, body }) => {
  await saveCharger(user.id, body);
  return { message: "Charger added." };
});
