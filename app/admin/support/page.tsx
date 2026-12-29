import { PageHeader } from "@/components/common/page";
import { TicketCard } from "@/components/layouts/support-page";
import { EmptyState } from "@/components/ui/card";
import { requireRole } from "@/lib/auth/dal";
import { Ticket } from "@/models/misc";

export default async function Page() {
  await requireRole("admin");
  const tickets = await Ticket.find().sort({ status: -1, updatedAt: -1 }).limit(50).lean();
  return (
    <>
      <PageHeader title="Support inbox" />
      <div className="space-y-4">{tickets.map((t) => <TicketCard key={String(t._id)} t={t} admin />)}</div>
      {!tickets.length && <EmptyState title="Inbox is empty">Messages from drivers, partners and the contact form arrive here.</EmptyState>}
    </>
  );
}
