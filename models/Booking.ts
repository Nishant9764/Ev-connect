import { Schema } from "mongoose";
import { BOOKING_STATUSES } from "@/lib/constants";
import { define, id } from "./define";

const schema = new Schema({
  reference: { type: String, required: true, unique: true },
  userId: { ...id("User") },
  partnerId: { ...id("Partner") },
  locationId: { ...id("Location") },
  chargerId: { ...id("Charger") },
  vehicleId: { type: Schema.Types.ObjectId, ref: "Vehicle" },
  unit: { type: Number, required: true },
  start: { type: Date, required: true },
  end: { type: Date, required: true },
  status: { type: String, enum: BOOKING_STATUSES, default: "pending" },
  checkInCode: { type: String, required: true },
  pricePerKwh: { type: Number, required: true },
  parkingFee: { type: Number, default: 0 },
  estimatedKwh: { type: Number, required: true },
  estimatedAmount: { type: Number, required: true },
  energyKwh: Number,
  finalAmount: Number,
  commissionRate: { type: Number, required: true },
  commission: Number,
  reason: String,
  idempotencyKey: { type: String, required: true },
  history: [{ status: String, at: Date, by: String, _id: false }],
}, { timestamps: true });
schema.index({ userId: 1, idempotencyKey: 1 }, { unique: true });
schema.index({ userId: 1, start: -1 });
schema.index({ partnerId: 1, start: -1 });

export const Booking = define("Booking", schema);

// One document per connector per 30 minutes: the unique index is what prevents double booking.
const slot = new Schema({
  chargerId: { ...id("Charger") },
  unit: { type: Number, required: true },
  slotStart: { type: Date, required: true },
  bookingId: { ...id("Booking"), index: true },
});
slot.index({ chargerId: 1, unit: 1, slotStart: 1 }, { unique: true });

export const BookingSlot = define("BookingSlot", slot);
