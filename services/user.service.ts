import { connectDb } from "@/lib/db/connect";
import { AppError } from "@/lib/errors";
import { hashPassword, hashToken, verifyPassword } from "@/lib/auth/crypto";
import { User } from "@/models/User";
import { Session } from "@/models/Session";
import { PasswordResetToken } from "@/models/tokens";

export async function updateProfile(userId: string, input: { name: string; phone: string }) {
  await connectDb();
  // Fields are listed explicitly: role, email and status can never be set from here.
  await User.updateOne({ _id: userId }, { $set: { name: input.name, phone: input.phone } }, { runValidators: true });
}

export async function changePassword(userId: string, current: string, next: string, sessionToken: string) {
  await connectDb();
  const user = await User.findById(userId).select("+passwordHash");
  if (!user || !(await verifyPassword(user.passwordHash, current))) {
    throw new AppError(400, "Your current password is incorrect.", "wrong_password",
      { currentPassword: "Incorrect password" });
  }
  user.passwordHash = await hashPassword(next);
  await user.save();
  await Session.deleteMany({ userId, tokenHash: { $ne: hashToken(sessionToken) } });
  await PasswordResetToken.deleteMany({ userId });
}
