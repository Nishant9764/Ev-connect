import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const schema = new Schema({
  tokenHash: { type: String, required: true, unique: true },
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  expiresAt: { type: Date, required: true, index: { expires: 0 } },
}, { timestamps: true });

export type TokenDoc = InferSchemaType<typeof schema>;
const model = (name: string) => (mongoose.models[name] as Model<TokenDoc>) || mongoose.model<TokenDoc>(name, schema);

export const EmailVerificationToken = model("EmailVerificationToken");
export const PasswordResetToken = model("PasswordResetToken");
