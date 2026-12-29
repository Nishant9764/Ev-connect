import { ActionButton } from "@/components/common/action-button";
import { Filters, PageHeader, PAGE_SIZE, pageNumber, Pagination, Status, Table, likeText } from "@/components/common/page";
import { requireRole } from "@/lib/auth/dal";
import { User } from "@/models/User";

export default async function Page({ searchParams }: { searchParams: Promise<{ page?: string; q?: string; status?: string }> }) {
  await requireRole("admin");
  const { page: p, q, status } = await searchParams;
  const page = pageNumber(p);
  const filter: Record<string, unknown> = { ...(status && { status: status as "active" }), ...(q && { $or: [{ name: likeText(q) }, { email: likeText(q) }, { phone: likeText(q) }] }) };
  const [rows, total] = await Promise.all([User.find(filter).sort({ createdAt: -1 }).skip((page - 1) * PAGE_SIZE).limit(PAGE_SIZE).lean(), User.countDocuments(filter)]);
  return (
    <>
      <PageHeader title="Users" />
      <Filters q={q} status={status} statuses={["active", "suspended"]} />
      <Table empty="No users match." head={["Name", "Contact", "Role", "Status", "Actions"]} rows={rows.map((u) => {
        const url = `/api/admin/users/${u._id}`;
        return [
          <strong key="n">{u.name}</strong>,
          <span key="c"><a className="block text-primary" href={`mailto:${u.email}`}>{u.email}</a><a className="text-primary" href={`tel:${u.phone}`}>{u.phone}</a></span>,
          u.role, <Status key="s" value={u.status} />,
          <div key="a" className="flex flex-wrap gap-2">
            <ActionButton url={url} body={{ action: "message" }} ask={{ name: "text", label: "Message" }}>Message</ActionButton>
            {u.role !== "admin" && <>
              <ActionButton url={url} body={{ action: "reset_password" }} confirm="Set a temporary password and sign this user out?">Reset password</ActionButton>
              {u.status === "active" ? <ActionButton url={url} body={{ action: "suspend" }} variant="danger" confirm="Suspend this account and sign it out?">Suspend</ActionButton>
                : <ActionButton url={url} body={{ action: "activate" }}>Reactivate</ActionButton>}
            </>}
          </div>,
        ];
      })} />
      <Pagination page={page} total={total} query={{ q, status }} />
    </>
  );
}
