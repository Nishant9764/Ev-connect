import Link from "next/link";
import { PageHeader, Status, Table } from "@/components/common/page";
import { NotApproved, partnerContext } from "@/components/layouts/partner-gate";
import { Button } from "@/components/ui/button";
import { Location } from "@/models/Location";

export default async function Page() {
  const { partner } = await partnerContext();
  if (partner?.status !== "approved") return <NotApproved status={partner?.status} />;
  const rows = await Location.find({ partnerId: partner._id }).sort({ createdAt: -1 }).lean();
  return (
    <>
      <PageHeader title="Locations"><Button asChild><Link href="/partner/locations/add">Add location</Link></Button></PageHeader>
      <Table empty="Add your first branch." head={["Name", "City", "Rating", "Status"]} rows={rows.map((l) => [
        <Link key="n" href={`/partner/locations/${l._id}`} className="font-semibold text-primary">{l.name}</Link>, l.city,
        l.reviewCount ? `${l.rating} (${l.reviewCount})` : "–",
        <span key="s"><Status value={l.status!} />{l.rejectionReason && <span className="block text-xs text-danger">{l.rejectionReason}</span>}</span>,
      ])} />
    </>
  );
}
