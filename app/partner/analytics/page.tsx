import { Chart } from "@/components/common/charts";
import { PageHeader, Stats } from "@/components/common/page";
import { NotApproved, partnerContext } from "@/components/layouts/partner-gate";
import { bookingSeries } from "@/lib/reports";
import { Booking } from "@/models/Booking";

export default async function Page() {
  const { partner } = await partnerContext();
  if (!partner) return <NotApproved />;
  const rows = await Booking.find({ partnerId: partner._id }).lean();
  const { daily, revenue, hours } = bookingSeries(rows as never);
  const visits = rows.filter((b) => b.status === "completed");
  const customers = visits.map((b) => String(b.userId));
  return (
    <>
      <PageHeader title="Analytics" />
      <Stats items={[["Customers via EV CONNECT", new Set(customers).size], ["Repeat customers", new Set(customers.filter((c, i) => customers.indexOf(c) !== i)).size], ["Energy supplied (kWh)", Math.round(visits.reduce((n, b) => n + (b.energyKwh ?? 0), 0))], ["Completed visits", visits.length]]} />
      <div className="grid gap-4 lg:grid-cols-2">
        <Chart title="Bookings per day" data={daily} /><Chart title="Revenue per day" data={revenue} unit="₹" /><Chart title="Popular start hours" data={hours} />
      </div>
    </>
  );
}
