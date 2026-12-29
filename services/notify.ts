import type { Types } from "mongoose";
import { AuditLog, Notification } from "@/models/misc";
import { User } from "@/models/User";
import { Partner } from "@/models/Partner";
import type { CurrentUser } from "./auth.service";

type Id = string | Types.ObjectId;

export const notify = (userId: Id, title: string, body: string, link?: string) =>
  Notification.create({ userId, title, body, link });

export async function notifyPartner(partnerId: Id, title: string, body: string, link?: string) {
  const partner = await Partner.findById(partnerId).lean();
  if (partner) await notify(partner.ownerId, title, body, link);
}

export async function notifyAdmins(title: string, body: string, link?: string) {
  const admins = await User.find({ role: "admin", status: "active" }, "_id").lean();
  await Notification.insertMany(admins.map((a) => ({ userId: a._id, title, body, link })));
}

export const audit = (actor: CurrentUser, action: string, target: string, detail?: string) =>
  AuditLog.create({ actorId: actor.id, actorName: actor.name, action, target, detail });
