import { randomBytes } from "node:crypto";
import { connectDb } from "@/lib/db/connect";
import { AppError } from "@/lib/errors";
import { hashPassword } from "@/lib/auth/crypto";
import { User } from "@/models/User";
import { Session } from "@/models/Session";
import { Partner } from "@/models/Partner";
import { Location } from "@/models/Location";
import { Charger } from "@/models/Charger";
import { Booking } from "@/models/Booking";
import { Notification, Review, Settings, Ticket } from "@/models/misc";
import { audit, notify } from "./notify";
import { refreshRating } from "./driver.service";
import type { CurrentUser } from "./auth.service";

export async function overview() {
  await connectDb();
  const [users, partners, approved, pending, locations, pendingLocations, chargers, available, bookings, tickets, money] = await Promise.all([
    User.countDocuments({ role: "user" }),
    Partner.countDocuments(),
    Partner.countDocuments({ status: "approved" }),
    Partner.countDocuments({ status: { $in: ["submitted", "under_review"] } }),
    Location.countDocuments({ status: "approved" }),
    Location.countDocuments({ status: "pending" }),
    Charger.countDocuments(),
    Charger.countDocuments({ status: "available" }),
    Booking.countDocuments(),
    Ticket.countDocuments({ status: "open" }),
    Booking.aggregate([{ $match: { status: "completed" } }, { $group: { _id: null, gross: { $sum: "$finalAmount" }, commission: { $sum: "$commission" } } }]),
  ]);
  return { users, partners, approved, pending, locations, pendingLocations, chargers, available, bookings, tickets,
    gross: money[0]?.gross ?? 0, commission: money[0]?.commission ?? 0 };
}

export async function actOnUser(admin: CurrentUser, userId: string, action: string, text?: string) {
  await connectDb();
  const user = await User.findById(userId);
  if (!user) throw new AppError(404, "User not found.", "not_found");
  if (action === "message") {
    if (!text) throw new AppError(400, "Write a message.", "validation");
    await notify(user._id, "Message from EV CONNECT", text);
    await audit(admin, "user.message", user.email);
    return { message: "Message sent to their notifications." };
  }
  if (user.role === "admin") throw new AppError(403, "Admin accounts cannot be changed here.", "forbidden");
  await audit(admin, `user.${action}`, user.email);
  if (action === "reset_password") {
    const temporary = `Ev-${randomBytes(6).toString("hex")}1`;
    user.passwordHash = await hashPassword(temporary);
    await user.save();
    await Session.deleteMany({ userId: user._id });
    return { message: `Temporary password: ${temporary} (shown once; share it privately).`, sticky: true };
  }
  user.status = action === "suspend" ? "suspended" : "active";
  await user.save();
  if (action === "suspend") await Session.deleteMany({ userId: user._id });
  return { message: action === "suspend" ? "Account suspended." : "Account reactivated." };
}

export async function reviewPartner(admin: CurrentUser, partnerId: string, action: string, reason?: string) {
  await connectDb();
  const allowed: Record<string, string[]> = { approve: ["submitted", "under_review", "suspended"], reject: ["submitted", "under_review"], suspend: ["approved"] };
  const partner = await Partner.findById(partnerId);
  if (!partner || !allowed[action]?.includes(partner.status)) throw new AppError(409, "That action is not possible for this partner.", "bad_state");
  if (action !== "approve" && !reason) throw new AppError(400, "A reason is required.", "validation");
  partner.status = action === "approve" ? "approved" : action === "reject" ? "rejected" : "suspended";
  partner.rejectionReason = action === "approve" ? undefined : reason;
  await partner.save();
  await notify(partner.ownerId, `Business ${partner.status}`, reason ? `Reason: ${reason}` : "You can now add locations and chargers.", "/partner/dashboard");
  await audit(admin, `partner.${action}`, partner.businessName ?? String(partner._id), reason);
}

export async function reviewLocation(admin: CurrentUser, locationId: string, action: string, reason?: string) {
  await connectDb();
  const location = await Location.findById(locationId);
  if (!location) throw new AppError(404, "Location not found.", "not_found");
  if (action !== "approve" && !reason) throw new AppError(400, "A reason is required.", "validation");
  if (action === "approve") {
    if (!(await Partner.exists({ _id: location.partnerId, status: "approved" }))) throw new AppError(409, "Approve the business first.", "bad_state");
    if (!(await Charger.exists({ locationId }))) throw new AppError(409, "This location has no chargers yet.", "bad_state");
    location.approvedAt ??= new Date();
  }
  location.status = action === "approve" ? "approved" : action === "reject" ? "rejected" : "inactive";
  location.rejectionReason = action === "approve" ? undefined : reason;
  await location.save();
  const partner = await Partner.findById(location.partnerId);
  if (partner) await notify(partner.ownerId, `Location ${location.status}`, `${location.name}${reason ? `: ${reason}` : ""}`, "/partner/locations");
  await audit(admin, `location.${action}`, location.name, reason);
}

export async function toggleReview(admin: CurrentUser, reviewId: string) {
  await connectDb();
  const review = await Review.findById(reviewId);
  if (!review) throw new AppError(404, "Review not found.", "not_found");
  review.hidden = !review.hidden;
  await review.save();
  await refreshRating(review.locationId);
  await audit(admin, review.hidden ? "review.hide" : "review.show", String(review._id));
}

export async function saveSettings(admin: CurrentUser, input: { commissionPercent: number; cancelMinutes: number }) {
  await connectDb();
  await Settings.updateOne({ _id: "platform" }, input, { upsert: true });
  await audit(admin, "settings.update", "platform", `commission ${input.commissionPercent}%, cancel window ${input.cancelMinutes} min`);
}

export async function announce(admin: CurrentUser, audience: string, title: string, body: string) {
  await connectDb();
  const users = await User.find({ status: "active", role: { $in: (audience === "all" ? ["user", "partner"] : [audience]) as ("user" | "partner")[] } }, "_id").lean();
  await Notification.insertMany(users.map((u) => ({ userId: u._id, title, body })));
  await audit(admin, "announcement", audience, title);
  return users.length;
}
