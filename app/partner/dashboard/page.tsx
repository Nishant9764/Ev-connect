import Link from "next/link";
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
    <>
      <PageHeader title={partner.businessName ?? "Dashboard"}><Status value={partner.status} /></PageHeader>
      {pending > 0 && <Card className="mb-4 flex flex-wrap items-center justify-between gap-2 border-primary"><p className="font-bold">{pending} booking request(s) waiting for you</p><Button asChild><Link href="/partner/bookings">Review</Link></Button></Card>}
      <Stats items={[
        ["Locations", locations.length], ["Chargers", chargers.length], ["Chargers in service", chargers.filter((c) => c.status === "available").length],
        ["Charging now", bookings.filter((b) => b.status === "checked_in").length], ["Today's bookings", bookings.filter((b) => istDay(b.start) === today).length],
        ["This month", bookings.filter((b) => istDay(b.start).startsWith(month)).length],
        ["Your earnings", rupees(bookings.filter((b) => b.status === "completed").reduce((n, b) => n + (b.finalAmount ?? 0) - (b.commission ?? 0), 0))],
        ["Average rating", reviews.length ? (reviews.reduce((n, r) => n + r.rating, 0) / reviews.length).toFixed(1) : "–"],
      ]} />
    </>
  );
}
