import { ActionButton } from "@/components/common/action-button";
import { Filters, PageHeader, PAGE_SIZE, pageNumber, Pagination, Status, Table, likeText } from "@/components/common/page";
import { requireRole } from "@/lib/auth/dal";
import { PARTNER_STATUSES } from "@/lib/constants";
import { label } from "@/lib/format";
import { Partner } from "@/models/Partner";

export default async function Page({ searchParams }: { searchParams: Promise<{ page?: string; q?: string; status?: string }> }) {
  await requireRole("admin");
  const { page: p, q, status } = await searchParams;
  const page = pageNumber(p);
  const filter: Record<string, unknown> = { ...(status && { status: status as "approved" }), ...(q && { businessName: likeText(q) }) };
  const [rows, total] = await Promise.all([
    Partner.find(filter).sort({ updatedAt: -1 }).skip((page - 1) * PAGE_SIZE).limit(PAGE_SIZE).populate<{ ownerId: { name: string; email: string; phone: string } }>("ownerId", "name email phone").lean(),
    Partner.countDocuments(filter),
  ]);
  return (
    <>
      <PageHeader title="Partners" />
      <Filters q={q} status={status} statuses={PARTNER_STATUSES} />
      <Table empty="No partners match." head={["Business", "Owner", "Status", "Actions"]} rows={rows.map((x) => {
        const url = `/api/admin/partners/${x._id}`;
        return [
          <span key="b"><strong>{x.businessName ?? "(not submitted)"}</strong><span className="block text-xs capitalize text-muted">{x.category && label(x.category)}{x.gstin && ` · GSTIN ${x.gstin}`}</span><span className="block text-xs">{x.address}</span><span className="block max-w-xs text-xs text-muted">{x.description}</span></span>,
          <span key="o">{x.ownerId?.name}<a className="block text-xs text-primary" href={`mailto:${x.ownerId?.email}`}>{x.ownerId?.email}</a><a className="block text-xs text-primary" href={`tel:${x.ownerId?.phone}`}>{x.ownerId?.phone}</a></span>,
          <Status key="s" value={x.status!} />,
          <div key="a" className="flex flex-wrap gap-2">
            {["submitted", "under_review", "suspended"].includes(x.status!) && <ActionButton url={url} body={{ action: "approve" }} variant="primary">Approve</ActionButton>}
            {["submitted", "under_review"].includes(x.status!) && <ActionButton url={url} body={{ action: "reject" }} variant="danger" ask={{ name: "reason", label: "Reason / documents needed" }}>Reject</ActionButton>}
            {x.status === "approved" && <ActionButton url={url} body={{ action: "suspend" }} variant="danger" ask={{ name: "reason", label: "Reason for suspension" }}>Suspend</ActionButton>}
          </div>,
        ];
      })} />
      <Pagination page={page} total={total} query={{ q, status }} />
    </>
  );
}
