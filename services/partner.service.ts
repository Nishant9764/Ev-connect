import type { z } from "zod";
import { connectDb } from "@/lib/db/connect";
import { AppError } from "@/lib/errors";
import { Partner } from "@/models/Partner";
import { Location } from "@/models/Location";
import { Charger } from "@/models/Charger";
import { Booking } from "@/models/Booking";
import { notifyAdmins } from "./notify";
import type { chargerSchema, locationSchema, onboardingSchema } from "@/lib/validations/app";

/** Always scoped by owner so one partner can never read another's record. */
export async function getPartnerForOwner(ownerId: string) {
  await connectDb();
  return Partner.findOne({ ownerId }).lean();
}

async function approvedPartner(ownerId: string) {
  const partner = await getPartnerForOwner(ownerId);
  if (partner?.status !== "approved") throw new AppError(403, "Your business must be approved first.", "not_approved");
  return partner;
}

export async function submitOnboarding(ownerId: string, input: z.infer<typeof onboardingSchema>) {
  await connectDb();
  const res = await Partner.updateOne(
    { ownerId, status: { $in: ["draft", "rejected", "submitted"] } },
    { $set: { ...input, status: "submitted" }, $unset: { rejectionReason: 1 } });
  if (!res.matchedCount) throw new AppError(409, "Your application can no longer be edited. Contact support.", "bad_state");
  await notifyAdmins("Partner awaiting review", `${input.businessName} submitted an application.`, "/admin/partners");
}

/** New and edited locations go back to the admin for review. */
export async function saveLocation(ownerId: string, input: z.infer<typeof locationSchema>, locationId?: string) {
  const partner = await approvedPartner(ownerId);
  const { lat, lng, ...rest } = input;
  const data = { ...rest, geo: { type: "Point" as const, coordinates: [lng, lat] }, status: "pending" as const };
  await Location.init();
  const location = locationId
    ? await Location.findOneAndUpdate({ _id: locationId, partnerId: partner._id }, data, { returnDocument: "after" })
    : await Location.create({ ...data, partnerId: partner._id });
  if (!location) throw new AppError(404, "Location not found.", "not_found");
  await notifyAdmins("Location awaiting review", `${location.name} (${partner.businessName}).`, "/admin/locations");
  return location;
}

export async function deactivateLocation(ownerId: string, locationId: string) {
  const partner = await approvedPartner(ownerId);
  const active = await Booking.exists({ locationId, partnerId: partner._id, status: { $in: ["pending", "confirmed", "checked_in"] } });
  if (active) throw new AppError(409, "Finish or reject the open bookings first.", "has_bookings");
  const res = await Location.updateOne({ _id: locationId, partnerId: partner._id }, { status: "inactive" });
  if (!res.matchedCount) throw new AppError(404, "Location not found.", "not_found");
}

export async function saveCharger(ownerId: string, input: z.infer<typeof chargerSchema>, chargerId?: string) {
  const partner = await approvedPartner(ownerId);
  if (!(await Location.exists({ _id: input.locationId, partnerId: partner._id }))) throw new AppError(404, "Location not found.", "not_found");
  const data = { ...input, statusUpdatedAt: new Date() };
  if (!chargerId) return Charger.create({ ...data, partnerId: partner._id });
  const charger = await Charger.findOneAndUpdate({ _id: chargerId, partnerId: partner._id }, data, { returnDocument: "after" });
  if (!charger) throw new AppError(404, "Charger not found.", "not_found");
  return charger;
}

export async function setChargerStatus(ownerId: string, chargerId: string, status: string) {
  const partner = await approvedPartner(ownerId);
  const res = await Charger.updateOne({ _id: chargerId, partnerId: partner._id }, { status, statusUpdatedAt: new Date() });
  if (!res.matchedCount) throw new AppError(404, "Charger not found.", "not_found");
}

export async function deleteCharger(ownerId: string, chargerId: string) {
  const partner = await approvedPartner(ownerId);
  if (await Booking.exists({ chargerId, partnerId: partner._id, status: { $in: ["pending", "confirmed", "checked_in"] } })) {
    throw new AppError(409, "Finish or reject the open bookings first.", "has_bookings");
  }
  const res = await Charger.deleteOne({ _id: chargerId, partnerId: partner._id });
  if (!res.deletedCount) throw new AppError(404, "Charger not found.", "not_found");
}
