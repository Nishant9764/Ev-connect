import { Schema } from "mongoose";
import { CHARGER_STATUSES, CONNECTORS } from "@/lib/constants";
import { define, id } from "./define";

const schema = new Schema({
  locationId: { ...id("Location"), index: true },
  partnerId: { ...id("Partner"), index: true },
  name: { type: String, required: true },
  currentType: { type: String, enum: ["AC", "DC"], required: true },
  powerKw: { type: Number, required: true },
  connectors: [{ type: String, enum: CONNECTORS }],
  connectorCount: { type: Number, required: true },
  pricePerKwh: { type: Number, required: true },
  status: { type: String, enum: CHARGER_STATUSES, default: "available" },
  statusUpdatedAt: { type: Date, default: Date.now },
}, { timestamps: true });

export const Charger = define("Charger", schema);
