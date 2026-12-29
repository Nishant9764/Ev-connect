import { connectDb } from "@/lib/db/connect";
import { AppError } from "@/lib/errors";
import { Notification, Ticket } from "@/models/misc";
import { notify, notifyAdmins } from "./notify";
import type { CurrentUser } from "./auth.service";

export async function openTicket(user: CurrentUser, subject: string, message: string) {
  await connectDb();
  await Ticket.create({ userId: user.id, subject, messages: [{ from: user.role, name: user.name, text: message, at: new Date() }] });
  await notifyAdmins("New support ticket", `${user.name}: ${subject}`, "/admin/support");
}

export async function guestTicket(name: string, email: string, message: string) {
  await connectDb();
  await Ticket.create({ guestName: name, guestEmail: email, subject: "Website contact form", messages: [{ from: "guest", name, text: message, at: new Date() }] });
  await notifyAdmins("New contact message", `From ${name} (${email})`, "/admin/support");
}

export async function replyTicket(user: CurrentUser, ticketId: string, message?: string, close?: boolean) {
  await connectDb();
  const ticket = await Ticket.findOne({ _id: ticketId, ...(user.role === "admin" ? {} : { userId: user.id }) });
  if (!ticket) throw new AppError(404, "Ticket not found.", "not_found");
  if (!message && !close) throw new AppError(400, "Write a reply first.", "validation", { message: "Required" });
  if (message) ticket.messages.push({ from: user.role, name: user.name, text: message, at: new Date() });
  ticket.status = close ? "closed" : user.role === "admin" ? "answered" : "open";
  await ticket.save();
  if (user.role !== "admin") await notifyAdmins("Ticket reply", ticket.subject, "/admin/support");
  else if (ticket.userId) {
    const owner = await (await import("@/models/User")).User.findById(ticket.userId).lean();
    await notify(ticket.userId, "Support replied", ticket.subject, `/${owner?.role ?? "user"}/support`);
  }
}

export async function markAllRead(userId: string) {
  await connectDb();
  await Notification.updateMany({ userId, read: false }, { read: true });
}
