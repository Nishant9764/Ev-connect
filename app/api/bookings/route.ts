import { NextResponse } from "next/server";
import { route } from "@/lib/api";
import { ROLES } from "@/lib/constants";
import { bookingSchema } from "@/lib/validations/app";
import { Booking } from "@/models/Booking";
import { bookingScope, createBooking } from "@/services/booking.service";

export const GET = route({ roles: ROLES }, async ({ user }) => ({
  bookings: await Booking.find(await bookingScope(user)).sort({ start: -1 }).limit(100)
    .select(user.role === "user" ? "" : "-checkInCode").lean(),
}));
export const POST = route({ roles: ["user"], body: bookingSchema, limit: [30, 600] }, async ({ user, body }) => {
  const booking = await createBooking(user, body);
  return NextResponse.json({ reference: booking.reference, redirect: `/user/bookings/${booking._id}` }, { status: 201 });
});
