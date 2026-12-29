import { BookingListPage, type ListParams } from "@/components/bookings/booking-list-page";
import { requireRole } from "@/lib/auth/dal";

export default async function Page({ searchParams }: { searchParams: ListParams }) {
  await requireRole("admin");
  return <BookingListPage role="admin" scope={{}} params={searchParams} />;
}
