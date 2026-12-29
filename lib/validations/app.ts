import { z } from "zod";
import { AMENITIES, CHARGER_STATUSES, CONNECTORS, PARTNER_CATEGORIES, VEHICLE_TYPES } from "@/lib/constants";

const text = (min: number, max: number, what: string) =>
  z.string().trim().min(min, `${what} is too short`).max(max, `${what} is too long`);
const optional = (max: number) => z.string().trim().max(max).optional();
const num = (min: number, max: number) => z.number("Enter a number").min(min, `Minimum ${min}`).max(max, `Maximum ${max}`);
export const objectId = z.string().regex(/^[a-f0-9]{24}$/, "Invalid id");
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use HH:MM");
const connectors = z.array(z.enum(CONNECTORS)).min(1, "Pick at least one connector");

export const vehicleSchema = z.strictObject({
  type: z.enum(VEHICLE_TYPES), brand: text(1, 40, "Brand"), model: text(1, 60, "Model"),
  registration: optional(20), batteryKwh: num(0.5, 500).optional(), connectors,
});
export const onboardingSchema = z.strictObject({
  businessName: text(2, 120, "Business name"), category: z.enum(PARTNER_CATEGORIES),
  address: text(5, 300, "Address"), gstin: optional(20), description: optional(1000),
});
export const locationSchema = z.strictObject({
  name: text(2, 120, "Name"), address: text(5, 300, "Address"), city: text(2, 60, "City"),
  lat: num(-90, 90), lng: num(-180, 180), description: optional(1000),
  open24h: z.boolean(), openTime: time, closeTime: time, parkingFee: num(0, 5000),
  amenities: z.array(z.enum(AMENITIES)),
}).refine((v) => v.open24h || v.openTime < v.closeTime, { message: "Closing time must be after opening", path: ["closeTime"] });
export const chargerSchema = z.strictObject({
  locationId: objectId, name: text(1, 60, "Name"), currentType: z.enum(["AC", "DC"]),
  powerKw: num(0.5, 500), connectors, connectorCount: num(1, 20).int(),
  pricePerKwh: num(0, 500), status: z.enum(CHARGER_STATUSES),
});
export const chargerStatusSchema = z.strictObject({ status: z.enum(CHARGER_STATUSES) });
export const bookingSchema = z.strictObject({
  chargerId: objectId, vehicleId: z.union([objectId, z.literal("")]).optional(),
  date: z.iso.date("Pick a date"), time, duration: z.coerce.number().refine((n) => [30, 60, 90, 120, 180, 240].includes(n), "Pick a duration"),
  idempotencyKey: z.string().min(10).max(80),
});
export const bookingActionSchema = z.strictObject({
  action: z.enum(["cancel", "confirm", "reject", "check_in", "complete", "no_show"]),
  reason: optional(300), code: optional(10), energyKwh: num(0, 1000).optional(),
});
export const reviewSchema = z.strictObject({ bookingId: objectId, rating: z.coerce.number().int().min(1).max(5), comment: optional(500) });
export const ticketSchema = z.strictObject({ subject: text(3, 120, "Subject"), message: text(5, 2000, "Message") });
export const replySchema = z.strictObject({ message: optional(2000), close: z.boolean().optional() });
export const userActionSchema = z.strictObject({ action: z.enum(["suspend", "activate", "reset_password", "message"]), text: optional(1000) });
export const reviewActionSchema = z.strictObject({ action: z.enum(["approve", "reject", "suspend", "deactivate"]), reason: optional(300) });
export const settingsSchema = z.strictObject({ commissionPercent: num(0, 50), cancelMinutes: num(0, 1440).int() });
export const announceSchema = z.strictObject({ audience: z.enum(["user", "partner", "all"]), title: text(3, 100, "Title"), body: text(5, 1000, "Message") });
