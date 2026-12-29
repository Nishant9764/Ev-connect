import { PageHeader, Table } from "@/components/common/page";
import { partnerContext } from "@/components/layouts/partner-gate";
import { dateTime } from "@/lib/format";
import { Location } from "@/models/Location";
import { Review } from "@/models/misc";

export default async function Page() {
  const { partner } = await partnerContext();
  const rows = await Review.find({ locationId: { $in: (await Location.distinct("_id", { partnerId: partner?._id })).map(String) }, hidden: false })
    .sort({ createdAt: -1 }).limit(100).populate<{ locationId: { name: string } }>("locationId", "name").lean();
  return (
    <>
      <PageHeader title="Reviews" />
      <Table empty="No reviews yet." head={["Location", "Rating", "Comment", "Date"]} rows={rows.map((r) => [r.locationId?.name, "★".repeat(r.rating), r.comment, dateTime(r.createdAt)])} />
    </>
  );
}
