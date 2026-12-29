import { ActionButton } from "@/components/common/action-button";
import { Filters, PageHeader, PAGE_SIZE, pageNumber, Pagination, Status, Table, likeText } from "@/components/common/page";
import { directionsUrl } from "@/components/stations/station-card";
import { requireRole } from "@/lib/auth/dal";
import { LOCATION_STATUSES } from "@/lib/constants";
import { Charger } from "@/models/Charger";
import { Location } from "@/models/Location";

export default async function Page({ searchParams }: { searchParams: Promise<{ page?: string; q?: string; status?: string }> }) {
  await requireRole("admin");
  const { page: p, q, status } = await searchParams;
  const page = pageNumber(p);
  const filter: Record<string, unknown> = { ...(status && { status: status as "approved" }), ...(q && { $or: [{ name: likeText(q) }, { city: likeText(q) }] }) };
  const [rows, total] = await Promise.all([
    Location.find(filter).sort({ updatedAt: -1 }).skip((page - 1) * PAGE_SIZE).limit(PAGE_SIZE).populate<{ partnerId: { businessName: string } }>("partnerId", "businessName").lean(),
    Location.countDocuments(filter),
  ]);
  const chargers = await Charger.find({ locationId: { $in: rows.map((r) => r._id) } }).lean();
  return (
    <>
      <PageHeader title="Locations and chargers" />
      <Filters q={q} status={status} statuses={LOCATION_STATUSES} />
      <Table empty="No locations match." head={["Location", "Chargers", "Status", "Actions"]} rows={rows.map((l) => {
        const url = `/api/admin/locations/${l._id}`;
        return [
          <span key="l"><strong>{l.name}</strong><span className="block text-xs">{l.partnerId?.businessName}</span><span className="block text-xs text-muted">{l.address}</span>
            <a className="text-xs text-primary" target="_blank" rel="noreferrer" href={directionsUrl(l.geo!.coordinates[1], l.geo!.coordinates[0])}>Check position</a></span>,
          <span key="c" className="text-xs">{chargers.filter((c) => String(c.locationId) === String(l._id)).map((c) => <span key={String(c._id)} className="block">{c.name}: {c.currentType} {c.powerKw} kW ({c.status})</span>)}</span>,
          <Status key="s" value={l.status!} />,
          <div key="a" className="flex flex-wrap gap-2">
            {l.status !== "approved" && <ActionButton url={url} body={{ action: "approve" }} variant="primary">Approve</ActionButton>}
            {l.status === "pending" && <ActionButton url={url} body={{ action: "reject" }} variant="danger" ask={{ name: "reason", label: "Reason" }}>Reject</ActionButton>}
            {l.status === "approved" && <ActionButton url={url} body={{ action: "deactivate" }} variant="danger" ask={{ name: "reason", label: "Reason (e.g. unsafe)" }}>Deactivate</ActionButton>}
          </div>,
        ];
      })} />
      <Pagination page={page} total={total} query={{ q, status }} />
    </>
  );
}
