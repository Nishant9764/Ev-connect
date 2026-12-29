import { randomBytes } from "node:crypto";
import mongoose from "mongoose";
import type { z } from "zod";
import { connectDb } from "@/lib/db/connect";
import { AppError } from "@/lib/errors";
import { SLOT_MINUTES, type BookingStatus } from "@/lib/constants";
import { dateTime, istDate, istDay, rupees } from "@/lib/format";
import { Booking, BookingSlot } from "@/models/Booking";
import { Charger } from "@/models/Charger";
import { Location } from "@/models/Location";
import { Partner } from "@/models/Partner";
import { Settings, Vehicle } from "@/models/misc";
import { isOpen } from "./station.service";
import { notify, notifyPartner } from "./notify";
import type { CurrentUser } from "./auth.service";
import type { bookingActionSchema, bookingSchema } from "@/lib/validations/app";

export async function getSettings() {
  await connectDb();
  const s = await Settings.findById("platform").lean();
  return { commissionPercent: s?.commissionPercent ?? 10, cancelMinutes: s?.cancelMinutes ?? 30 };
}

const code = (bytes: number) => randomBytes(bytes).toString("hex").toUpperCase();
/** Rough planning figure: real chargers deliver less than rated power. */
export const estimateKwh = (powerKw: number, minutes: number, batteryKwh?: number | null) => {
  const delivered = powerKw * (minutes / 60) * 0.8;
  return Math.round(Math.min(delivered, batteryKwh ?? Infinity) * 10) / 10;
};

export async function createBooking(user: CurrentUser, input: z.infer<typeof bookingSchema>) {
  await connectDb();
  await Promise.all([Booking.init(), BookingSlot.init()]);
  const repeat = await Booking.findOne({ userId: user.id, idempotencyKey: input.idempotencyKey });
  if (repeat) return repeat;

  const start = istDate(input.date, input.time);
  const end = new Date(start.getTime() + input.duration * 60_000);
  if (start.getTime() % (SLOT_MINUTES * 60_000) !== 0) throw new AppError(400, "Pick a time on the hour or half hour.", "validation", { time: "Use :00 or :30" });
  // The slot already in progress may still be booked ("charge now").
  if (start.getTime() < Date.now() - SLOT_MINUTES * 60_000) throw new AppError(400, "That time has passed.", "validation", { time: "In the past" });
  if (start.getTime() > Date.now() + 30 * 86400_000) throw new AppError(400, "Book up to 30 days ahead.", "validation", { date: "Too far ahead" });

  const charger = await Charger.findById(input.chargerId).lean();
  const location = charger && await Location.findOne({ _id: charger.locationId, status: "approved" }).lean();
  const partner = location && await Partner.findOne({ _id: location.partnerId, status: "approved" }).lean();
  if (!charger || !location || !partner) throw new AppError(404, "This charger is not open for booking.", "not_found");
  if (charger.status !== "available") throw new AppError(409, "This charger is currently out of service.", "unavailable");
  if (!isOpen(location, start, end)) throw new AppError(400, "The location is closed for part of that time.", "validation", { time: "Outside opening hours" });

  const vehicle = input.vehicleId ? await Vehicle.findOne({ _id: input.vehicleId, userId: user.id }).lean() : null;
  if (input.vehicleId && !vehicle) throw new AppError(404, "Vehicle not found.", "not_found");
  if (vehicle && !vehicle.connectors.some((c) => charger.connectors.includes(c))) {
    throw new AppError(400, "This charger has no connector that fits that vehicle.", "validation", { vehicleId: "Not compatible" });
  }

  const slots: Date[] = [];
  for (let t = start.getTime(); t < end.getTime(); t += SLOT_MINUTES * 60_000) slots.push(new Date(t));
  const estimatedKwh = estimateKwh(charger.powerKw, input.duration, vehicle?.batteryKwh);
  const { commissionPercent } = await getSettings();

  // Try each connector; the unique slot index rejects overlaps, even between concurrent requests.
  for (let unit = 0; unit < charger.connectorCount; unit++) {
    const bookingId = new mongoose.Types.ObjectId();
    const session = await mongoose.startSession();
    try {
      await session.withTransaction(async () => {
        await BookingSlot.insertMany(slots.map((slotStart) => ({ chargerId: charger._id, unit, slotStart, bookingId })), { session });
        await Booking.create([{
          _id: bookingId, reference: `EVC-${code(4)}`, checkInCode: code(3), userId: user.id, partnerId: partner._id,
          locationId: location._id, chargerId: charger._id, vehicleId: vehicle?._id, unit, start, end,
          pricePerKwh: charger.pricePerKwh, parkingFee: location.parkingFee, estimatedKwh,
          estimatedAmount: Math.round(estimatedKwh * charger.pricePerKwh + location.parkingFee),
          commissionRate: commissionPercent, idempotencyKey: input.idempotencyKey,
          history: [{ status: "pending", at: new Date(), by: user.name }],
        }], { session });
      });
      const booking = (await Booking.findById(bookingId))!;
      await notifyPartner(partner._id, "New booking request", `${booking.reference} at ${location.name}, ${dateTime(start)}.`, "/partner/bookings");
      return booking;
    } catch (error) {
      const e = error as { code?: number; message?: string };
      if (e.code !== 11000) throw error;
      if (e.message?.includes("idempotencyKey")) return (await Booking.findOne({ userId: user.id, idempotencyKey: input.idempotencyKey }))!;
    } finally {
      await session.endSession();
    }
  }
  throw new AppError(409, "All connectors are booked for that time. Try another time or charger.", "slot_taken");
}

type Action = z.infer<typeof bookingActionSchema>["action"];
const transitions: Record<Action, { from: BookingStatus[]; to: BookingStatus; by: CurrentUser["role"][] }> = {
  cancel: { from: ["pending", "confirmed"], to: "cancelled", by: ["user", "admin"] },
  confirm: { from: ["pending"], to: "confirmed", by: ["partner"] },
  reject: { from: ["pending", "confirmed"], to: "rejected", by: ["partner"] },
  check_in: { from: ["confirmed"], to: "checked_in", by: ["partner"] },
  complete: { from: ["checked_in"], to: "completed", by: ["partner"] },
  no_show: { from: ["confirmed"], to: "no_show", by: ["partner"] },
};

/** Restricts every query to bookings the caller is allowed to see. */
export async function bookingScope(user: CurrentUser) {
  await connectDb();
  if (user.role === "admin") return {};
  if (user.role === "user") return { userId: user.id };
  const partner = await Partner.findOne({ ownerId: user.id }, "_id").lean();
  return { partnerId: partner?._id ?? null };
}

export async function actOnBooking(user: CurrentUser, bookingId: string, input: z.infer<typeof bookingActionSchema>) {
  const booking = await Booking.findOne({ _id: bookingId, ...(await bookingScope(user)) });
  if (!booking) throw new AppError(404, "Booking not found.", "not_found");
  const rule = transitions[input.action];
  if (!rule.by.includes(user.role)) throw new AppError(403, "You cannot do that.", "forbidden");
  const from = booking.status as BookingStatus;
  if (!rule.from.includes(from)) throw new AppError(409, `A ${from.replace("_", " ")} booking cannot be changed this way.`, "bad_state");

  const set: Record<string, unknown> = { status: rule.to };
  if (input.action === "cancel" && user.role === "user") {
    const { cancelMinutes } = await getSettings();
    if (booking.start.getTime() - Date.now() < cancelMinutes * 60_000) {
      throw new AppError(409, `Bookings can be cancelled up to ${cancelMinutes} minutes before they start.`, "too_late");
    }
  }
  if (input.action === "reject") {
    if (!input.reason) throw new AppError(400, "Give a reason for rejecting.", "validation");
    set.reason = input.reason;
  }
  if (input.action === "check_in") {
    if (input.code?.trim().toUpperCase() !== booking.checkInCode) throw new AppError(400, "That check-in code does not match.", "validation");
    if (istDay(booking.start) !== istDay()) throw new AppError(409, "Check-in opens on the day of the booking.", "bad_state");
  }
  if (input.action === "no_show" && booking.start.getTime() > Date.now()) {
    throw new AppError(409, "The booking has not started yet.", "bad_state");
  }
  if (input.action === "complete") {
    const energy = input.energyKwh ?? booking.estimatedKwh;
    const amount = Math.round(energy * booking.pricePerKwh + (booking.parkingFee ?? 0));
    Object.assign(set, { energyKwh: energy, finalAmount: amount, commission: Math.round(amount * booking.commissionRate) / 100 });
  }

  // Conditional update: if someone else changed the status first, nothing is written.
  const updated = await Booking.findOneAndUpdate(
    { _id: booking._id, status: from },
    { $set: set, $push: { history: { status: rule.to, at: new Date(), by: user.name } } },
    { returnDocument: "after" });
  if (!updated) throw new AppError(409, "This booking was just changed. Refresh and try again.", "bad_state");
  if (["cancelled", "rejected", "no_show", "completed"].includes(rule.to)) await BookingSlot.deleteMany({ bookingId: booking._id });

  const words = rule.to.replace("_", " ");
  const extra = input.action === "reject" ? ` Reason: ${input.reason}` : input.action === "complete" ? ` Amount to pay at location: ${rupees(updated.finalAmount!)}.` : "";
  if (user.role !== "user") await notify(updated.userId, `Booking ${words}`, `${updated.reference} is now ${words}.${extra}`, `/user/bookings/${updated._id}`);
  if (user.role !== "partner") await notifyPartner(updated.partnerId, `Booking ${words}`, `${updated.reference} is now ${words}.`, "/partner/bookings");
  return updated;
}

/** Releases requests the partner never answered. Called when booking lists load. */
export async function expireStale() {
  await connectDb();
  const stale = await Booking.find({ status: "pending", end: { $lt: new Date() } }, "_id").lean();
  if (!stale.length) return;
  const ids = stale.map((b) => b._id);
  await Booking.updateMany({ _id: { $in: ids }, status: "pending" }, { status: "expired" });
  await BookingSlot.deleteMany({ bookingId: { $in: ids } });
}
