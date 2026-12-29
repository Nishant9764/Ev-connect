import { Schema } from "mongoose";
import { PARTNER_CATEGORIES, PARTNER_STATUSES } from "@/lib/constants";
import { define, id } from "./define";

const schema = new Schema({
  ownerId: { ...id("User"), unique: true },
  businessName: { type: String, trim: true },
  category: { type: String, enum: PARTNER_CATEGORIES },
  address: String,
  gstin: String,
  description: String,
  status: { type: String, enum: PARTNER_STATUSES, required: true, default: "draft", index: true },
  rejectionReason: String,
}, { timestamps: true });

export const Partner = define("Partner", schema);
