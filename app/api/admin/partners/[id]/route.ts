import { route } from "@/lib/api";
import { reviewActionSchema } from "@/lib/validations/app";
import { reviewPartner } from "@/services/admin.service";

export const PATCH = route({ roles: ["admin"], body: reviewActionSchema }, async ({ user, body, id }) => {
  await reviewPartner(user, id, body.action, body.reason);
  return { message: "Partner updated." };
});
