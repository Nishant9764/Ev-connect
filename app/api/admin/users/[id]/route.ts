import { route } from "@/lib/api";
import { userActionSchema } from "@/lib/validations/app";
import { actOnUser } from "@/services/admin.service";

export const PATCH = route({ roles: ["admin"], body: userActionSchema }, async ({ user, body, id }) =>
  actOnUser(user, id, body.action, body.text));
