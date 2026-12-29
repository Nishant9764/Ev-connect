import mongoose from "mongoose";
import type { z } from "zod";
import { connectDb } from "@/lib/db/connect";
// import { env } from "@/lib/env";
import { AppError } from "@/lib/errors";
import { hashPassword, hashToken, newToken, verifyPassword } from "@/lib/auth/crypto";
// import { sendEmail } from "@/lib/email/send";
// import { existingAccountEmail, resetEmail, verificationEmail, welcomeEmail } from "@/emails/templates";
import { User } from "@/models/User";
import { Partner } from "@/models/Partner";
import { Session } from "@/models/Session";
// import { EmailVerificationToken, PasswordResetToken } from "@/models/tokens";
import type { registerSchema, loginSchema } from "@/lib/validations/auth";

const HOUR = 3600_000;
// const link = (path: string) => new URL(path, env().APP_URL).toString();

// EMAIL OFF (demo): token and verification helpers
// async function issueToken(Model: typeof EmailVerificationToken, userId: mongoose.Types.ObjectId, ttl: number) {
//   const token = newToken();
//   await Model.deleteMany({ userId });
//   await Model.create({ userId, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + ttl) });
//   return token;
// }
//
// async function sendVerification(user: { _id: mongoose.Types.ObjectId; name: string; email: string }) {
//   const token = await issueToken(EmailVerificationToken, user._id, 24 * HOUR);
//   await sendEmail(user.email, verificationEmail(user.name, link(`/verify-email?token=${token}`)));
// }

/** With email off, the account is usable immediately and a duplicate email is reported. */
export async function register(input: z.infer<typeof registerSchema>) {
  await connectDb();
  await User.init(); // unique email index must exist before the first insert
  const passwordHash = await hashPassword(input.password);
  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      const [user] = await User.create([{
        name: input.name, email: input.email, phone: input.phone, passwordHash,
        role: input.accountType, termsAcceptedAt: new Date(), emailVerifiedAt: new Date(),
      }], { session });
      if (input.accountType === "partner") await Partner.create([{ ownerId: user._id }], { session });
    });
  } catch (error) {
    if ((error as { code?: number }).code !== 11000) throw error;
    throw new AppError(409, "An account with this email already exists. Try logging in.", "exists", { email: "Already registered" });
  } finally {
    await session.endSession();
  }
}

// EMAIL OFF (demo): original registration, resend and verify flow
// /** Resolves the same way for new and existing emails so accounts cannot be probed. */
// export async function register(input: z.infer<typeof registerSchema>) {
//   await connectDb();
//   await User.init(); // unique email index must exist before the first insert
//   const passwordHash = await hashPassword(input.password);
//   const session = await mongoose.startSession();
//   let created;
//   try {
//     await session.withTransaction(async () => {
//       const [user] = await User.create([{
//         name: input.name, email: input.email, phone: input.phone, passwordHash,
//         role: input.accountType, termsAcceptedAt: new Date(),
//       }], { session });
//       if (input.accountType === "partner") await Partner.create([{ ownerId: user._id }], { session });
//       created = user;
//     });
//   } catch (error) {
//     if ((error as { code?: number }).code !== 11000) throw error;
//     const existing = await User.findOne({ email: input.email });
//     if (existing) await sendEmail(existing.email, existingAccountEmail(existing.name, link("/forgot-password")));
//     return;
//   } finally {
//     await session.endSession();
//   }
//   await sendVerification(created!);
// }
//
// export async function resendVerification(email: string) {
//   await connectDb();
//   const user = await User.findOne({ email });
//   if (user && !user.emailVerifiedAt && user.status === "active") await sendVerification(user);
// }
//
// export async function verifyEmail(token: string) {
//   await connectDb();
//   const record = await EmailVerificationToken.findOneAndDelete({ tokenHash: hashToken(token), expiresAt: { $gt: new Date() } });
//   if (!record) throw new AppError(400, "This verification link is invalid or has expired.", "invalid_token");
//   const user = await User.findByIdAndUpdate(record.userId, { emailVerifiedAt: new Date() }, { returnDocument: "after" });
//   if (user) await sendEmail(user.email, welcomeEmail(user.name, link("/login")));
// }

let dummyHash: Promise<string> | undefined;

export async function login(input: z.infer<typeof loginSchema>) {
  await connectDb();
  const user = await User.findOne({ email: input.email }).select("+passwordHash");
  dummyHash ??= hashPassword(newToken());
  const ok = await verifyPassword(user?.passwordHash ?? (await dummyHash), input.password);
  if (!user || !ok) throw new AppError(401, "Incorrect email or password.", "invalid_credentials");
  // Status is only revealed to someone who knows the password.
  if (user.status !== "active") throw new AppError(403, "This account is suspended. Contact support.", "suspended");
  // EMAIL OFF (demo): verification check
  // if (!user.emailVerifiedAt) throw new AppError(403, "Verify your email before logging in.", "unverified");

  const token = newToken();
  const maxAge = input.remember ? 30 * 24 * HOUR : 12 * HOUR;
  await Session.create({ userId: user._id, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + maxAge) });
  return { token, maxAgeSeconds: input.remember ? maxAge / 1000 : undefined, role: user.role };
}

export type CurrentUser = {
  id: string; name: string; email: string; phone: string;
  role: "user" | "partner" | "admin";
};

export async function getSessionUser(token: string | undefined): Promise<CurrentUser | null> {
  if (!token) return null;
  await connectDb();
  const session = await Session.findOne({ tokenHash: hashToken(token), expiresAt: { $gt: new Date() } }).lean();
  if (!session) return null;
  const user = await User.findById(session.userId).lean();
  if (!user || user.status !== "active") return null;
  return { id: String(user._id), name: user.name, email: user.email, phone: user.phone, role: user.role };
}

export async function logout(token: string | undefined) {
  if (!token) return;
  await connectDb();
  await Session.deleteOne({ tokenHash: hashToken(token) });
}

// EMAIL OFF (demo): email-based password reset. Admins reset passwords from the Users screen instead.
// export async function forgotPassword(email: string) {
//   await connectDb();
//   const user = await User.findOne({ email });
//   if (!user || user.status !== "active") return;
//   const token = await issueToken(PasswordResetToken, user._id, HOUR);
//   await sendEmail(user.email, resetEmail(user.name, link(`/reset-password?token=${token}`)));
// }
//
// export async function resetPassword(token: string, password: string) {
//   await connectDb();
//   const passwordHash = await hashPassword(password);
//   const session = await mongoose.startSession();
//   try {
//     await session.withTransaction(async () => {
//       const record = await PasswordResetToken.findOneAndDelete(
//         { tokenHash: hashToken(token), expiresAt: { $gt: new Date() } }, { session });
//       if (!record) throw new AppError(400, "This reset link is invalid or has expired.", "invalid_token");
//       // Receiving the link proves control of the inbox.
//       await User.updateOne({ _id: record.userId },
//         [{ $set: { passwordHash: { $literal: passwordHash }, emailVerifiedAt: { $ifNull: ["$emailVerifiedAt", "$$NOW"] } } }],
//         { session, updatePipeline: true });
//       await Session.deleteMany({ userId: record.userId }, { session });
//     });
//   } finally {
//     await session.endSession();
//   }
// }
