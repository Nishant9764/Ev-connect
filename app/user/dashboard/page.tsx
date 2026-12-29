import Link from "next/link";
import { ArrowRight, Car, MapPin, Route, Sparkles } from "lucide-react";
import { Stats, Status } from "@/components/common/page";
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
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-[26px] bg-navy-deep px-6 py-7 text-white shadow-[0_24px_60px_-28px_rgba(4,11,20,0.55)] sm:px-8">
        <div aria-hidden className="hero-grid pointer-events-none absolute inset-0 opacity-45" />
        <div aria-hidden className="animate-aurora pointer-events-none absolute -right-12 -top-16 h-64 w-64 rounded-full bg-electric/20 blur-[90px]" />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-electric">
              <Sparkles aria-hidden className="size-3.5" /> Driver Hub
            </span>
            <h1 className="text-2xl font-extrabold tracking-[-0.03em] sm:text-3xl">Hello, {user.name}</h1>
            <p className="text-sm text-white/70">Discover available chargers nearby, track your slots, or plan your next route.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="electric"><Link href="/user/map"><MapPin aria-hidden className="size-4" /> Find a charger</Link></Button>
            <Button asChild variant="glass"><Link href="/user/trip"><Route aria-hidden className="size-4" /> Plan a trip</Link></Button>
          </div>
        </div>
      </div>

      <Stats items={[["Upcoming", upcoming.length], ["Completed visits", done], ["Vehicles", vehicles], ["Favourites", favourites]]} />

      {!vehicles && (
        <Card className="flex flex-wrap items-center justify-between gap-3 border-primary/25 bg-primary-soft/50 text-sm">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-white text-primary shadow-xs">
              <Car aria-hidden className="size-5" />
            </span>
            <span className="font-medium text-navy">Add your EV so we can automatically check connector compatibility before you book.</span>
          </div>
          <Button asChild variant="secondary"><Link href="/user/vehicles">Add a vehicle <ArrowRight aria-hidden className="size-4" /></Link></Button>
        </Card>
      )}

      {upcoming.length > 0 && (
        <Card>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-extrabold tracking-tight text-navy">Upcoming bookings</h2>
            <Link href="/user/bookings" className="text-xs font-bold text-primary hover:underline">View all</Link>
          </div>
          <div className="divide-y divide-line/80">
            {upcoming.map((b) => (
              <Link key={String(b._id)} href={`/user/bookings/${b._id}`} className="-mx-2 flex flex-wrap items-center justify-between gap-2 rounded-xl px-2 py-3 text-sm transition hover:bg-primary-soft/35">
                <span><strong className="text-navy">{b.locationId?.name}</strong> <span className="text-muted">· {dateTime(b.start)} · about {rupees(b.estimatedAmount)}</span></span>
                <Status value={b.status!} />
              </Link>
            ))}
          </div>
        </Card>
      )}

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-extrabold tracking-tight text-navy">Stations around Bengaluru</h2>
          <Link href="/user/map" className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline">
            Explore map <ArrowRight aria-hidden className="size-3.5" />
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-2">{nearby.slice(0, 4).map((s) => <StationCard key={s.id} s={s} />)}</div>
      </section>
    </div>
  );
}
