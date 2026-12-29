import { route } from "@/lib/api";
import { ROLES } from "@/lib/constants";
import { replySchema } from "@/lib/validations/app";
import { replyTicket } from "@/services/support.service";

export const PATCH = route({ roles: ROLES, body: replySchema }, async ({ user, body, id }) => {
  await replyTicket(user, id, body.message, body.close);
  return { message: body.close ? "Ticket closed." : "Reply sent." };
});
