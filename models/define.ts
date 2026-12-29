import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

export const id = (ref: string) => ({ type: Schema.Types.ObjectId, ref, required: true } as const);

export function define<S extends Schema>(name: string, schema: S) {
  return (mongoose.models[name] as Model<InferSchemaType<S>>) || mongoose.model<InferSchemaType<S>>(name, schema as never);
}
