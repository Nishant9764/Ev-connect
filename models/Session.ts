import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const schema = new Schema({
  tokenHash: { type: String, required: true, unique: true },
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  expiresAt: { type: Date, required: true, index: { expires: 0 } },
}, { timestamps: true });

export type SessionDoc = InferSchemaType<typeof schema>;
export const Session = (mongoose.models.Session as Model<SessionDoc>) || mongoose.model<SessionDoc>("Session", schema);
