import { ActionButton } from "@/components/common/action-button";
import { ApiForm, type FieldDef } from "@/components/common/api-form";
import { PageHeader } from "@/components/common/page";
import { Card } from "@/components/ui/card";
import { requireRole } from "@/lib/auth/dal";
import { CONNECTORS, VEHICLE_TYPES } from "@/lib/constants";
import { Vehicle } from "@/models/misc";

type V = { type?: string; brand?: string; model?: string; registration?: string | null; batteryKwh?: number | null; connectors?: string[] };
const fields = (v: V = {}): FieldDef[] => [
  { name: "type", label: "Type", type: "select", options: [...VEHICLE_TYPES], value: v.type ?? "4-wheeler" },
  { name: "brand", label: "Brand", required: true, value: v.brand },
  { name: "model", label: "Model", required: true, value: v.model },
  { name: "registration", label: "Registration (optional)", value: v.registration ?? "" },
  { name: "batteryKwh", label: "Battery kWh (optional)", type: "number", value: v.batteryKwh ?? "" },
  { name: "connectors", label: "Compatible connectors", type: "checks", options: [...CONNECTORS], value: v.connectors },
];

export default async function Page() {
  const user = await requireRole("user");
  const vehicles = await Vehicle.find({ userId: user.id }).lean();
  return (
    <>
      <PageHeader title="Vehicles" />
      <div className="grid items-start gap-4 lg:grid-cols-2">
        {vehicles.map((v) => (
          <Card key={String(v._id)}>
            <h2 className="font-bold">{v.brand} {v.model}</h2>
            <p className="text-sm text-muted">{v.type}{v.batteryKwh ? ` · ${v.batteryKwh} kWh` : ""}{v.registration ? ` · ${v.registration}` : ""} · {v.connectors.join(", ")}</p>
            <details className="my-3"><summary className="cursor-pointer text-sm font-semibold text-primary">Edit</summary>
              <div className="mt-3"><ApiForm url={`/api/users/vehicles/${v._id}`} method="PATCH" submit="Save" fields={fields({ ...v, connectors: [...v.connectors] })} /></div></details>
            <ActionButton url={`/api/users/vehicles/${v._id}`} method="DELETE" variant="danger" confirm="Delete this vehicle?">Delete</ActionButton>
          </Card>
        ))}
        <Card><h2 className="mb-3 font-bold">Add a vehicle</h2><ApiForm url="/api/users/vehicles" reset submit="Add vehicle" fields={fields()} /></Card>
      </div>
    </>
  );
}
