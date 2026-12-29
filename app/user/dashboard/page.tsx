import Link from "next/link";
import { PageHeader, Stats, Status } from "@/components/common/page";
import { StationCard } from "@/components/stations/station-card";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { requireRole } from "@/lib/auth/dal";
import { dateTime, rupees } from "@/lib/format";
import { Booking } from "@/models/Booking";
import { Favourite, Vehicle } from "@/models/misc";
import { expireStale } from "@/services/booking.service";
import { nearbyStations } from "@/services/station.service";

export default async function Page() {
  const user = await requireRole("user");
  await expireStale();
  const [upcoming, vehicles, favourites, done, nearby] = await Promise.all([
    Booking.find({ userId: user.id, status: { $in: ["pending", "confirmed", "checked_in"] }, end: { $gte: new Date() } }).sort({ start: 1 }).limit(3)
      .populate<{ locationId: { name: string } }>("locationId", "name").lean(),
    Vehicle.countDocuments({ userId: user.id }),
    Favourite.countDocuments({ userId: user.id }),
    Booking.countDocuments({ userId: user.id, status: "completed" }),
    nearbyStations(12.9716, 77.5946, 50),
  ]);
  return (
    <>
      <PageHeader title={`Hello, ${user.name}`}>
        <Button asChild><Link href="/user/map">Find a charger</Link></Button>
        <Button asChild variant="secondary"><Link href="/user/trip">Plan a trip</Link></Button>
      </PageHeader>
      <Stats items={[["Upcoming", upcoming.length], ["Completed visits", done], ["Vehicles", vehicles], ["Favourites", favourites]]} />
      {!vehicles && <Card className="mb-4 text-sm">Add your EV so we can check connector fit. <Link className="font-semibold text-primary" href="/user/vehicles">Add a vehicle</Link></Card>}
      {upcoming.length > 0 && (
        <Card className="mb-6">
          <h2 className="mb-2 font-bold">Upcoming bookings</h2>
          {upcoming.map((b) => (
            <Link key={String(b._id)} href={`/user/bookings/${b._id}`} className="flex flex-wrap items-center justify-between gap-2 border-t border-line py-3 text-sm">
              <span><strong>{b.locationId?.name}</strong> · {dateTime(b.start)} · about {rupees(b.estimatedAmount)}</span><Status value={b.status!} />
            </Link>
          ))}
        </Card>
      )}
      <h2 className="mb-3 font-bold">Stations around Bengaluru</h2>
      <div className="grid gap-3 md:grid-cols-2">{nearby.slice(0, 4).map((s) => <StationCard key={s.id} s={s} />)}</div>
    </>
  );
}
