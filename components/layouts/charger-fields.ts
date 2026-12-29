import type { FieldDef } from "@/components/common/api-form";
import { CHARGER_STATUSES, CONNECTORS } from "@/lib/constants";

export const chargerFields = (locations?: [string, string][]): FieldDef[] => [
  ...(locations ? [{ name: "locationId", label: "Location", type: "select", options: locations, wide: true } as FieldDef] : []),
  { name: "name", label: "Charger name / ID", required: true },
  { name: "currentType", label: "AC or DC", type: "select", options: ["AC", "DC"] },
  { name: "powerKw", label: "Power (kW)", type: "number", required: true },
  { name: "pricePerKwh", label: "Price per kWh (₹)", type: "number", required: true },
  { name: "connectorCount", label: "Number of connectors", type: "number", value: 1, required: true },
  { name: "status", label: "Status", type: "select", options: [...CHARGER_STATUSES] },
  { name: "connectors", label: "Connector types", type: "checks", options: [...CONNECTORS] },
];
