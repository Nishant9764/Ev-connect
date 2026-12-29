import Link from "next/link";
import { AlertCircle, ArrowRight, ShieldCheck } from "lucide-react";
import { Chart } from "@/components/common/charts";
import { Stats } from "@/components/common/page";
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
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-[26px] bg-navy-deep px-6 py-7 text-white shadow-[0_24px_60px_-28px_rgba(4,11,20,0.55)] sm:px-8">
        <div aria-hidden className="hero-grid pointer-events-none absolute inset-0 opacity-45" />
        <div aria-hidden className="animate-aurora pointer-events-none absolute -right-12 -top-16 h-64 w-64 rounded-full bg-electric/18 blur-[90px]" />
        <div className="relative space-y-1.5">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-electric">
            <ShieldCheck aria-hidden className="size-3.5" /> Admin Command Center
          </span>
          <h1 className="text-2xl font-extrabold tracking-[-0.03em] sm:text-3xl">Platform Overview</h1>
          <p className="text-sm text-white/70">Network health, partner approvals, revenue metrics, and daily booking trends.</p>
        </div>
      </div>

      {queue.some(([n]) => n > 0) && (
        <Card className="border-amber-300/60 bg-amber-50/70">
          <div className="mb-2.5 flex items-center gap-2 font-extrabold text-warning">
            <AlertCircle aria-hidden className="size-4.5" />
            <h2>Needs your attention</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {queue.filter(([n]) => n > 0).map(([n, text, href]) => (
              <Link key={href} href={href} className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-navy shadow-xs ring-1 ring-amber-300/70 transition hover:border-primary hover:text-primary">
                <span className="rounded-full bg-amber-100 px-1.5 py-0.5 text-warning">{n}</span>
                {text}
                <ArrowRight aria-hidden className="size-3.5" />
              </Link>
            ))}
          </div>
        </Card>
      )}

      <Stats items={[["Drivers", o.users], ["Partners", o.partners], ["Approved partners", o.approved], ["Pending verifications", o.pending], ["Live locations", o.locations], ["Chargers", o.chargers], ["Chargers in service", o.available], ["Bookings", o.bookings], ["Booking value", rupees(o.gross)], ["Commission earned", rupees(o.commission)]]} />
      <div className="grid gap-4 lg:grid-cols-2"><Chart title="Bookings per day" data={daily} /><Chart title="Booking value per day" data={revenue} unit="₹" /></div>
    </div>
  );
}
