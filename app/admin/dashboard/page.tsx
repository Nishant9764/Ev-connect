import Link from "next/link";
import { Chart } from "@/components/common/charts";
import { PageHeader, Stats } from "@/components/common/page";
import { Card } from "@/components/ui/card";
import { requireRole } from "@/lib/auth/dal";
import { daysAgo, rupees } from "@/lib/format";
import { bookingSeries } from "@/lib/reports";
import { Booking } from "@/models/Booking";
import { overview } from "@/services/admin.service";

export default async function Page() {
  await requireRole("admin");
  const o = await overview();
  const { daily, revenue } = bookingSeries((await Booking.find({ start: { $gte: daysAgo(15) } }).lean()) as never);
  const queue: [number, string, string][] = [[o.pending, "partner application(s)", "/admin/partners?status=submitted"], [o.pendingLocations, "location(s) to review", "/admin/locations?status=pending"], [o.tickets, "open support ticket(s)", "/admin/support"]];
  return (
    <>
      <PageHeader title="Overview" />
      {queue.some(([n]) => n > 0) && (
        <Card className="mb-4"><h2 className="mb-2 font-bold">Needs your attention</h2>
          {queue.filter(([n]) => n > 0).map(([n, text, href]) => <p key={href} className="text-sm"><Link className="font-semibold text-primary" href={href}>{n} {text}</Link></p>)}
        </Card>
      )}
      <Stats items={[["Drivers", o.users], ["Partners", o.partners], ["Approved partners", o.approved], ["Pending verifications", o.pending], ["Live locations", o.locations], ["Chargers", o.chargers], ["Chargers in service", o.available], ["Bookings", o.bookings], ["Booking value", rupees(o.gross)], ["Commission earned", rupees(o.commission)]]} />
      <div className="grid gap-4 lg:grid-cols-2"><Chart title="Bookings per day" data={daily} /><Chart title="Booking value per day" data={revenue} unit="₹" /></div>
    </>
  );
}
