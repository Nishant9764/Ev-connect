import mongoose from "mongoose";
import { env } from "@/lib/env";

mongoose.set("strictQuery", true);
// Note: `sanitizeFilter` is not enabled; every query value comes from Zod-validated strings.

const store = globalThis as unknown as { _mongoose?: Promise<typeof mongoose> };

export function connectDb() {
  store._mongoose ??= mongoose.connect(env().MONGODB_URI, { serverSelectionTimeoutMS: 5000 }).catch((error) => {
    store._mongoose = undefined;
    throw error;
  });
  return store._mongoose;
}
