import { route } from "@/lib/api";
import { ROLES } from "@/lib/constants";
import { bookingActionSchema } from "@/lib/validations/app";
import { actOnBooking } from "@/services/booking.service";

export const PATCH = route({ roles: ROLES, body: bookingActionSchema }, async ({ user, body, id }) => {
  const booking = await actOnBooking(user, id, body);
  return { message: `Booking ${booking.status!.replace("_", " ")}.` };
});
