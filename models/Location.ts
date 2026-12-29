import { Schema } from "mongoose";
import { AMENITIES, LOCATION_STATUSES } from "@/lib/constants";
import { define, id } from "./define";

// A location is one branch; it is what drivers see as a "station".
const schema = new Schema({
  partnerId: { ...id("Partner"), index: true },
  name: { type: String, required: true },
  address: { type: String, required: true },
  city: { type: String, required: true, index: true },
  geo: {
    type: { type: String, enum: ["Point"], required: true, default: "Point" },
    coordinates: { type: [Number], required: true },
  },
  description: String,
  open24h: { type: Boolean, default: false },
  openTime: { type: String, default: "08:00" },
  closeTime: { type: String, default: "22:00" },
  parkingFee: { type: Number, default: 0 },
  amenities: [{ type: String, enum: AMENITIES }],
  status: { type: String, enum: LOCATION_STATUSES, default: "pending", index: true },
  rejectionReason: String,
  rating: { type: Number, default: 0 },
  reviewCount: { type: Number, default: 0 },
  approvedAt: Date,
}, { timestamps: true });
schema.index({ geo: "2dsphere" });

export const Location = define("Location", schema);
