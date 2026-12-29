import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";
import { ROLES } from "@/lib/constants";

const schema = new Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  phone: { type: String, required: true, trim: true },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ROLES, required: true, default: "user", immutable: true },
  status: { type: String, enum: ["active", "suspended"], required: true, default: "active" },
  emailVerifiedAt: { type: Date, default: null },
  termsAcceptedAt: { type: Date, required: true },
}, { timestamps: true });

export type UserDoc = InferSchemaType<typeof schema>;
export const User = (mongoose.models.User as Model<UserDoc>) || mongoose.model<UserDoc>("User", schema);
