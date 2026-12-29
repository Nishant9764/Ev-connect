import { BookingListPage, type ListParams } from "@/components/bookings/booking-list-page";
import { NotApproved, partnerContext } from "@/components/layouts/partner-gate";

export default async function Page({ searchParams }: { searchParams: ListParams }) {
  const { partner } = await partnerContext();
  if (!partner) return <NotApproved />;
  return <BookingListPage role="partner" scope={{ partnerId: partner._id }} params={searchParams} />;
}
