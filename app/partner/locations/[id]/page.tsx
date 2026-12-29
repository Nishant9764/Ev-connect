import { notFound } from "next/navigation";
import { isValidObjectId } from "mongoose";
import { ActionButton } from "@/components/common/action-button";
import { ApiForm } from "@/components/common/api-form";
import { PageHeader, Status } from "@/components/common/page";
import { chargerFields } from "@/components/layouts/charger-fields";
import { NotApproved, partnerContext } from "@/components/layouts/partner-gate";
import { LocationForm } from "@/components/maps/location-form";
import { Card } from "@/components/ui/card";
import { Charger } from "@/models/Charger";
import { Location } from "@/models/Location";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { partner } = await partnerContext();
  if (partner?.status !== "approved") return <NotApproved status={partner?.status} />;
  const { id } = await params;
  if (!isValidObjectId(id)) notFound();
  const l = await Location.findOne({ _id: id, partnerId: partner._id }).lean();
  if (!l) notFound();
  const chargers = await Charger.find({ locationId: l._id }).lean();
  return (
    <>
      <PageHeader title={l.name}><Status value={l.status!} />
        {l.status !== "inactive" && <ActionButton url={`/api/partners/locations/${id}`} method="DELETE" variant="danger" confirm="Drivers will no longer see this location.">Deactivate</ActionButton>}
      </PageHeader>
      <Card className="mb-4">
        <h2 className="mb-3 font-bold">Chargers ({chargers.length})</h2>
        {chargers.map((c) => <p key={String(c._id)} className="border-t border-line py-2 text-sm"><strong>{c.name}</strong> · {c.currentType} {c.powerKw} kW · {c.connectors.join(", ")} × {c.connectorCount} · ₹{c.pricePerKwh}/kWh</p>)}
        <details open={!chargers.length} className="mt-3"><summary className="cursor-pointer text-sm font-semibold text-primary">Add a charger</summary>
          <div className="mt-3"><ApiForm url="/api/chargers" extra={{ locationId: id }} reset submit="Add charger" fields={chargerFields()} /></div></details>
      </Card>
      <Card><h2 className="mb-3 font-bold">Location details</h2>
        <LocationForm id={id} initial={{ name: l.name, address: l.address, city: l.city, lat: l.geo!.coordinates[1], lng: l.geo!.coordinates[0], description: l.description ?? "", open24h: !!l.open24h, openTime: l.openTime!, closeTime: l.closeTime!, parkingFee: l.parkingFee!, amenities: [...l.amenities] }} />
      </Card>
    </>
  );
}
