import { route } from "@/lib/api";
import { contactSchema } from "@/lib/validations/auth";
import { guestTicket } from "@/services/support.service";

export const POST = route({ body: contactSchema, limit: [5, 3600] }, async ({ body }) => {
  await guestTicket(body.name, body.email, body.message);
  return { message: "Message received. Our team will contact you." };
});
