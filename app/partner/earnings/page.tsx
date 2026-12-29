import Link from "next/link";
import { PageHeader, Stats, Table } from "@/components/common/page";
import { NotApproved, partnerContext } from "@/components/layouts/partner-gate";
import { Button } from "@/components/ui/button";
import { dateTime, daysAgo, istDay, rupees } from "@/lib/format";
import { Booking } from "@/models/Booking";

export default async function Page() {
  const { partner } = await partnerContext();
  if (!partner) return <NotApproved />;
  const rows = await Booking.find({ partnerId: partner._id, status: "completed" }).sort({ start: -1 }).lean();
  const net = (list: typeof rows) => list.reduce((n, b) => n + b.finalAmount! - b.commission!, 0);
  const today = istDay(), week = istDay(daysAgo(6));
  return (
    <>
      <PageHeader title="Earnings"><Button asChild variant="secondary"><Link href="/api/export" prefetch={false}>Download statement (CSV)</Link></Button></PageHeader>
      <Stats items={[
        ["Gross booking value", rupees(rows.reduce((n, b) => n + b.finalAmount!, 0))], ["Platform commission", rupees(rows.reduce((n, b) => n + b.commission!, 0))],
        ["Your share", rupees(net(rows))], ["Today", rupees(net(rows.filter((b) => istDay(b.start) === today)))],
        ["Last 7 days", rupees(net(rows.filter((b) => istDay(b.start) >= week)))], ["This month", rupees(net(rows.filter((b) => istDay(b.start).startsWith(today.slice(0, 7)))))],
      ]} />
      <p className="mb-3 text-sm text-muted">Customers pay you at the location. Online payments and settlements are not part of this version, so commission is shown as an amount owed to the platform.</p>
      <Table empty="No completed bookings yet." head={["Booking", "Date", "Amount", "Commission", "Your share"]} rows={rows.slice(0, 50).map((b) => [
        b.reference, dateTime(b.start), rupees(b.finalAmount!), `${rupees(b.commission!)} (${b.commissionRate}%)`, rupees(b.finalAmount! - b.commission!),
      ])} />
    </>
  );
}
