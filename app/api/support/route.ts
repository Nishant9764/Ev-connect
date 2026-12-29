import { route } from "@/lib/api";
import { ticketSchema } from "@/lib/validations/app";
import { openTicket } from "@/services/support.service";

export const POST = route({ roles: ["user", "partner"], body: ticketSchema, limit: [10, 3600] }, async ({ user, body }) => {
  await openTicket(user, body.subject, body.message);
  return { message: "Sent. Replies appear here and in your notifications." };
});
