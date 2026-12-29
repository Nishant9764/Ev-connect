import Link from "next/link";
import { ArrowRight, BellRing, Building2 } from "lucide-react";
import { PageHeader, Stats, Status } from "@/components/common/page";
import { NotApproved, partnerContext } from "@/components/layouts/partner-gate";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { istDay, rupees } from "@/lib/format";
import { Booking } from "@/models/Booking";
import { Charger } from "@/models/Charger";
import { Location } from "@/models/Location";
import { Review } from "@/models/misc";
import { expireStale } from "@/services/booking.service";

export default async function Page() {
  const { user, partner } = await partnerContext();
  if (partner?.status !== "approved") return <><PageHeader title={`Hello, ${user.name}`} />{partner?.rejectionReason && <Card className="mb-4 text-sm text-danger">Reason from admin: {partner.rejectionReason}</Card>}<NotApproved status={partner?.status} /></>;
  await expireStale();
  const [locations, chargers, bookings, reviews] = await Promise.all([
    Location.find({ partnerId: partner._id }).lean(), Charger.find({ partnerId: partner._id }).lean(),
    Booking.find({ partnerId: partner._id }).lean(), Review.find({ locationId: { $in: (await Location.distinct("_id", { partnerId: partner._id })).map(String) }, hidden: false }).lean(),
  ]);
  const today = istDay(), month = today.slice(0, 7);
  const pending = bookings.filter((b) => b.status === "pending").length;
  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-[26px] bg-navy-deep px-6 py-7 text-white shadow-[0_24px_60px_-28px_rgba(4,11,20,0.55)] sm:px-8">
        <div aria-hidden className="hero-grid pointer-events-none absolute inset-0 opacity-45" />
        <div aria-hidden className="animate-aurora pointer-events-none absolute -right-12 -top-16 h-64 w-64 rounded-full bg-cyan-glow/18 blur-[90px]" />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-electric">
              <Building2 aria-hidden className="size-3.5" /> Partner Portal
            </span>
            <h1 className="text-2xl font-extrabold tracking-[-0.03em] sm:text-3xl">{partner.businessName ?? "Dashboard"}</h1>
            <p className="text-sm text-white/70">Monitor your chargers, live bookings, ratings, and host earnings in real time.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Status value={partner.status} />
            <Button asChild variant="electric"><Link href="/partner/bookings">Manage bookings <ArrowRight aria-hidden className="size-4" /></Link></Button>
          </div>
        </div>
      </div>

      {pending > 0 && (
        <Card className="flex flex-wrap items-center justify-between gap-3 border-primary/35 bg-primary-soft/60">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-white text-primary shadow-xs">
              <BellRing aria-hidden className="size-5" />
            </span>
            <p className="font-extrabold text-navy">{pending} booking request(s) waiting for your confirmation</p>
          </div>
          <Button asChild><Link href="/partner/bookings">Review requests</Link></Button>
        </Card>
      )}

      <Stats items={[
        ["Locations", locations.length], ["Chargers", chargers.length], ["Chargers in service", chargers.filter((c) => c.status === "available").length],
        ["Charging now", bookings.filter((b) => b.status === "checked_in").length], ["Today's bookings", bookings.filter((b) => istDay(b.start) === today).length],
        ["This month", bookings.filter((b) => istDay(b.start).startsWith(month)).length],
        ["Your earnings", rupees(bookings.filter((b) => b.status === "completed").reduce((n, b) => n + (b.finalAmount ?? 0) - (b.commission ?? 0), 0))],
        ["Average rating", reviews.length ? (reviews.reduce((n, r) => n + r.rating, 0) / reviews.length).toFixed(1) : "–"],
      ]} />
    </div>
  );
}
