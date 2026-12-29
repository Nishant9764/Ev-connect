import { RateLimit } from "@/models/RateLimit";
import { AppError } from "@/lib/errors";
import { keyed } from "./crypto";

/** Fixed-window counter shared by all app instances through MongoDB. */
export async function rateLimit(scope: string, identifier: string, limit: number, windowSeconds: number) {
  const window = Math.floor(Date.now() / (windowSeconds * 1000));
  const _id = `${scope}:${keyed(identifier)}:${window}`;
  const bump = () => RateLimit.findOneAndUpdate(
    { _id },
    { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date((window + 1) * windowSeconds * 1000) } },
    { upsert: true, returnDocument: "after" },
  ).lean();
  // Two first requests can race on the upsert; the retry then finds the document.
  const doc = await bump().catch((error) => { if (error?.code === 11000) return bump(); throw error; });
  if (doc!.count > limit) throw new AppError(429, "Too many attempts. Please wait a while and try again.", "rate_limited");
}
