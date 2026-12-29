import { route } from "@/lib/api";
import { reviewActionSchema } from "@/lib/validations/app";
import { reviewLocation } from "@/services/admin.service";

export const PATCH = route({ roles: ["admin"], body: reviewActionSchema }, async ({ user, body, id }) => {
  await reviewLocation(user, id, body.action, body.reason);
  return { message: "Location updated." };
});
