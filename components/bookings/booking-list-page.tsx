import Link from "next/link";
import { Filters, PageHeader, PAGE_SIZE, pageNumber, Pagination, likeText } from "@/components/common/page";
import { Button } from "@/components/ui/button";
import { BOOKING_STATUSES } from "@/lib/constants";
import { Booking } from "@/models/Booking";
import { expireStale } from "@/services/booking.service";
import { BookingTable, type BookingRow } from "./booking-table";

export type ListParams = Promise<{ page?: string; q?: string; status?: string }>;

export async function BookingListPage({ role, scope, params }: { role: "partner" | "admin"; scope: object; params: ListParams }) {
  const { page: p, q, status } = await params;
  await expireStale();
  const page = pageNumber(p);
  const filter: Record<string, unknown> = { ...scope, ...(status && { status }), ...(q && { reference: likeText(q) }) };
  const [rows, total] = await Promise.all([
    Booking.find(filter).sort({ start: -1 }).skip((page - 1) * PAGE_SIZE).limit(PAGE_SIZE).select("-checkInCode")
      .populate("userId", "name phone").populate("locationId", "name").populate("chargerId", "name").populate("partnerId", "businessName").lean(),
    Booking.countDocuments(filter),
  ]);
  return (
    <>
      <PageHeader title="Bookings"><Button asChild variant="secondary"><Link href="/api/export" prefetch={false}>Export CSV</Link></Button></PageHeader>
      <Filters q={q} status={status} statuses={BOOKING_STATUSES} />
      <BookingTable role={role} rows={rows as unknown as BookingRow[]} />
      <Pagination page={page} total={total} query={{ q, status }} />
    </>
  );
}
