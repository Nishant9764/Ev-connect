import Link from "next/link";
import { Filters, PageHeader, PAGE_SIZE, pageNumber, Pagination, Status, Table, likeText } from "@/components/common/page";
import { requireRole } from "@/lib/auth/dal";
import { BOOKING_STATUSES } from "@/lib/constants";
import { dateTime, rupees } from "@/lib/format";
import { Booking } from "@/models/Booking";
import { expireStale } from "@/services/booking.service";

export default async function Page({ searchParams }: { searchParams: Promise<{ page?: string; q?: string; status?: string }> }) {
  const user = await requireRole("user");
  const { page: p, q, status } = await searchParams;
  await expireStale();
  const page = pageNumber(p);
  const filter: Record<string, unknown> = { userId: user.id, ...(status && { status }), ...(q && { reference: likeText(q) }) };
  const [rows, total] = await Promise.all([
    Booking.find(filter).sort({ start: -1 }).skip((page - 1) * PAGE_SIZE).limit(PAGE_SIZE).populate<{ locationId: { name: string } }>("locationId", "name").lean(),
    Booking.countDocuments(filter),
  ]);
  return (
    <>
      <PageHeader title="My bookings" />
      <Filters q={q} status={status} statuses={BOOKING_STATUSES} />
      <Table empty="No bookings match." head={["Reference", "Station", "When", "Amount", "Status"]} rows={rows.map((b) => [
        <Link key="r" href={`/user/bookings/${b._id}`} className="font-semibold text-primary">{b.reference}</Link>,
        b.locationId?.name, dateTime(b.start), b.finalAmount != null ? rupees(b.finalAmount) : `~${rupees(b.estimatedAmount)}`, <Status key="s" value={b.status!} />,
      ])} />
      <Pagination page={page} total={total} query={{ q, status }} />
    </>
  );
}
