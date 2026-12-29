import { Schema } from "mongoose";
import { CONNECTORS, VEHICLE_TYPES } from "@/lib/constants";
import { define, id } from "./define";

export const Vehicle = define("Vehicle", new Schema({
  userId: { ...id("User"), index: true },
  type: { type: String, enum: VEHICLE_TYPES, required: true },
  brand: { type: String, required: true },
  model: { type: String, required: true },
  registration: String,
  batteryKwh: Number,
  connectors: [{ type: String, enum: CONNECTORS }],
}, { timestamps: true }));

const favourite = new Schema({ userId: id("User"), locationId: id("Location") }, { timestamps: true });
favourite.index({ userId: 1, locationId: 1 }, { unique: true });
export const Favourite = define("Favourite", favourite);

export const Review = define("Review", new Schema({
  bookingId: { ...id("Booking"), unique: true },
  userId: id("User"),
  locationId: { ...id("Location"), index: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: String,
  hidden: { type: Boolean, default: false },
}, { timestamps: true }));

export const Ticket = define("SupportTicket", new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User", index: true }, // empty for website visitors
  guestName: String,
  guestEmail: String,
  subject: { type: String, required: true },
  status: { type: String, enum: ["open", "answered", "closed"], default: "open" },
  messages: [{ from: String, name: String, text: String, at: Date, _id: false }],
}, { timestamps: true }));

export const Notification = define("UserNotification", new Schema({
  userId: { ...id("User"), index: true },
  title: { type: String, required: true },
  body: { type: String, required: true },
  link: String,
  read: { type: Boolean, default: false },
}, { timestamps: true }));

export const AuditLog = define("AuditLog", new Schema({
  actorId: id("User"),
  actorName: String,
  action: { type: String, required: true },
  target: String,
  detail: String,
}, { timestamps: true }));

export const Settings = define("Settings", new Schema({
  _id: { type: String, default: "platform" },
  commissionPercent: { type: Number, default: 10 },
  cancelMinutes: { type: Number, default: 30 },
}));
