import { ActionButton } from "@/components/common/action-button";
import { PageHeader, Table } from "@/components/common/page";
import { requireRole } from "@/lib/auth/dal";
import { Review } from "@/models/misc";

export default async function Page() {
  await requireRole("admin");
  const rows = await Review.find().sort({ createdAt: -1 }).limit(100)
    .populate<{ locationId: { name: string } }>("locationId", "name").populate<{ userId: { name: string } }>("userId", "name").lean();
  return (
    <>
      <PageHeader title="Review moderation" />
      <Table empty="No reviews yet." head={["Location", "By", "Review", "Visibility"]} rows={rows.map((r) => [
        r.locationId?.name, r.userId?.name, <span key="r">{"★".repeat(r.rating)}<span className="block">{r.comment}</span></span>,
        <ActionButton key="a" url={`/api/admin/reviews/${r._id}`} confirm={r.hidden ? "Show this review publicly again?" : "Hide this review from drivers and partners?"}>{r.hidden ? "Show" : "Hide"}</ActionButton>,
      ])} />
    </>
  );
}
