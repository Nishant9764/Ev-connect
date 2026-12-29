import { PageHeader, PAGE_SIZE, pageNumber, Pagination, Table } from "@/components/common/page";
import { requireRole } from "@/lib/auth/dal";
import { dateTime } from "@/lib/format";
import { AuditLog } from "@/models/misc";

export default async function Page({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  await requireRole("admin");
  const page = pageNumber((await searchParams).page);
  const [rows, total] = await Promise.all([AuditLog.find().sort({ createdAt: -1 }).skip((page - 1) * PAGE_SIZE).limit(PAGE_SIZE).lean(), AuditLog.countDocuments()]);
  return (
    <>
      <PageHeader title="Audit log" />
      <Table empty="No admin actions yet." head={["When", "Admin", "Action", "Target", "Detail"]} rows={rows.map((a) => [dateTime(a.createdAt), a.actorName, a.action, a.target, a.detail])} />
      <Pagination page={page} total={total} />
    </>
  );
}
