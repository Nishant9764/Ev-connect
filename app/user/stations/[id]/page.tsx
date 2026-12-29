import { notFound } from "next/navigation";
import { isValidObjectId } from "mongoose";
import { ActionButton } from "@/components/common/action-button";
import { PageHeader, Status } from "@/components/common/page";
import { BookingForm } from "@/components/bookings/booking-form";
import { StationCard } from "@/components/stations/station-card";
import { Card } from "@/components/ui/card";
import { requireRole } from "@/lib/auth/dal";
import { dateTime, rupees } from "@/lib/format";
import { Charger } from "@/models/Charger";
import { Location } from "@/models/Location";
import { Favourite, Review, Vehicle } from "@/models/misc";
import { stationsByIds } from "@/services/station.service";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireRole("user");
  const { id } = await params;
  if (!isValidObjectId(id)) notFound();
  const [station] = await stationsByIds([id]);
  if (!station) notFound();
  const [location, chargers, vehicles, favourite, reviews] = await Promise.all([
    Location.findById(id).lean(), Charger.find({ locationId: id }).lean(), Vehicle.find({ userId: user.id }).lean(),
    Favourite.exists({ userId: user.id, locationId: id }),
    Review.find({ locationId: id, hidden: false }).sort({ createdAt: -1 }).limit(20).populate<{ userId: { name: string } }>("userId", "name").lean(),
  ]);
  const bookable = chargers.filter((c) => c.status === "available");
  return (
    <>
      <PageHeader title={station.name}>
        <ActionButton url={`/api/users/favourites/${id}`} method={favourite ? "DELETE" : "POST"}>{favourite ? "Remove favourite" : "Add to favourites"}</ActionButton>
      </PageHeader>
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <div className="space-y-4">
          <StationCard s={station} />
          <Card className="text-sm">
            <p>{station.address}</p>
            {location?.description && <p className="mt-2 text-muted">{location.description}</p>}
            <h2 className="mb-2 mt-4 font-bold">Chargers</h2>
            {chargers.map((c) => (
              <div key={String(c._id)} className="flex items-center justify-between gap-2 border-t border-line py-2">
                <div><p className="font-semibold">{c.name}</p><p className="text-xs text-muted">{c.currentType} {c.powerKw} kW · {c.connectors.join(", ")} × {c.connectorCount} · {rupees(c.pricePerKwh)}/kWh</p>
                  <p className="text-xs text-muted">Status updated by partner {dateTime(c.statusUpdatedAt!)}</p></div>
                <Status value={c.status!} />
              </div>
            ))}
          </Card>
        </div>
        <div className="space-y-4">
          <Card>
            <h2 className="mb-3 font-bold">Book a slot</h2>
            {bookable.length ? (
              <BookingForm parkingFee={station.parkingFee}
                chargers={bookable.map((c) => ({ id: String(c._id), name: c.name, powerKw: c.powerKw, price: c.pricePerKwh, connectors: [...c.connectors] }))}
                vehicles={vehicles.map((v) => ({ id: String(v._id), name: `${v.brand} ${v.model}`, batteryKwh: v.batteryKwh, connectors: [...v.connectors] }))} />
            ) : <p className="text-sm text-muted">No charger is in service right now.</p>}
          </Card>
          <Card>
            <h2 className="mb-2 font-bold">Reviews</h2>
            {reviews.map((r) => (
              <div key={String(r._id)} className="border-t border-line py-2 text-sm">
                <p><span className="text-amber-500">{"★".repeat(r.rating)}</span> <strong>{r.userId?.name}</strong></p><p>{r.comment}</p>
              </div>
            ))}
            {!reviews.length && <p className="text-sm text-muted">No reviews yet.</p>}
          </Card>
        </div>
      </div>
    </>
  );
}
