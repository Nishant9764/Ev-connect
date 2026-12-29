import mongoose, { Schema, type Model } from "mongoose";

type RateLimitDoc = { _id: string; count: number; expiresAt: Date };
const schema = new Schema<RateLimitDoc>({
  _id: { type: String, required: true },
  count: { type: Number, required: true },
  expiresAt: { type: Date, required: true, index: { expires: 0 } },
}, { versionKey: false });

export const RateLimit = (mongoose.models.RateLimit as Model<RateLimitDoc>) || mongoose.model<RateLimitDoc>("RateLimit", schema);
