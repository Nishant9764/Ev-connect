import type { z } from "zod";
import { connectDb } from "@/lib/db/connect";
import { AppError } from "@/lib/errors";
import { Booking } from "@/models/Booking";
import { Location } from "@/models/Location";
import { Favourite, Review, Vehicle } from "@/models/misc";
import { notifyPartner } from "./notify";
import type { reviewSchema, vehicleSchema } from "@/lib/validations/app";

export async function saveVehicle(userId: string, input: z.infer<typeof vehicleSchema>, vehicleId?: string) {
  await connectDb();
  if (!vehicleId) return Vehicle.create({ ...input, userId });
  const vehicle = await Vehicle.findOneAndUpdate({ _id: vehicleId, userId }, input, { returnDocument: "after" });
  if (!vehicle) throw new AppError(404, "Vehicle not found.", "not_found");
  return vehicle;
}

export async function deleteVehicle(userId: string, vehicleId: string) {
  await connectDb();
  const res = await Vehicle.deleteOne({ _id: vehicleId, userId });
  if (!res.deletedCount) throw new AppError(404, "Vehicle not found.", "not_found");
}

export async function setFavourite(userId: string, locationId: string, on: boolean) {
  await connectDb();
  if (!on) return void (await Favourite.deleteOne({ userId, locationId }));
  if (!(await Location.exists({ _id: locationId, status: "approved" }))) throw new AppError(404, "Station not found.", "not_found");
  await Favourite.updateOne({ userId, locationId }, {}, { upsert: true });
}

export async function addReview(userId: string, input: z.infer<typeof reviewSchema>) {
  await connectDb();
  await Review.init();
  const booking = await Booking.findOne({ _id: input.bookingId, userId, status: "completed" });
  if (!booking) throw new AppError(409, "You can review only your completed bookings.", "bad_state");
  try {
    await Review.create({ ...input, userId, locationId: booking.locationId });
  } catch (error) {
    if ((error as { code?: number }).code === 11000) throw new AppError(409, "You already reviewed this visit.", "exists");
    throw error;
  }
  await refreshRating(booking.locationId);
  await notifyPartner(booking.partnerId, "New review", `${input.rating} star review received.`, "/partner/reviews");
}

export async function refreshRating(locationId: unknown) {
  const [stats] = await Review.aggregate([
    { $match: { locationId, hidden: false } },
    { $group: { _id: null, rating: { $avg: "$rating" }, count: { $sum: 1 } } },
  ]);
  await Location.updateOne({ _id: locationId }, { rating: Math.round((stats?.rating ?? 0) * 10) / 10, reviewCount: stats?.count ?? 0 });
}
