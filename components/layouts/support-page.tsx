import { ApiForm } from "@/components/common/api-form";
import { PageHeader, Status } from "@/components/common/page";
import { Card } from "@/components/ui/card";
import { dateTime } from "@/lib/format";
import { Ticket } from "@/models/misc";

type TicketRow = { _id: unknown; subject: string; status: string; guestEmail?: string | null; messages: { from?: string | null; name?: string | null; text?: string | null; at?: Date | null }[] };

export function TicketCard({ t, admin }: { t: TicketRow; admin?: boolean }) {
  return (
    <Card>
      <div className="flex items-center justify-between gap-2"><h2 className="font-bold">{t.subject}</h2><Status value={t.status} /></div>
      {t.guestEmail && <p className="text-sm">Website visitor. Reply by email: <a className="font-semibold text-primary" href={`mailto:${t.guestEmail}`}>{t.guestEmail}</a></p>}
      <ul className="my-3 space-y-2">
        {t.messages.map((m, i) => (
          <li key={i} className={`rounded-control p-3 text-sm ${m.from === "admin" ? "bg-emerald-50" : "bg-surface"}`}>
            <p className="text-xs font-bold">{m.name} {m.from === "admin" && "(EV CONNECT team)"} <span className="font-normal text-muted">{m.at && dateTime(m.at)}</span></p>
            <p className="whitespace-pre-wrap">{m.text}</p>
          </li>
        ))}
      </ul>
      {t.status !== "closed" && (
        <ApiForm url={`/api/support/${t._id}`} method="PATCH" reset submit="Send"
          fields={[{ name: "message", label: admin ? "Reply or note" : "Reply", type: "textarea" }, { name: "close", label: "Close this ticket", type: "checkbox" }]} />
      )}
    </Card>
  );
}

export async function SupportPage({ userId }: { userId: string }) {
  const tickets = await Ticket.find({ userId }).sort({ updatedAt: -1 }).limit(30).lean();
  return (
    <>
      <PageHeader title="Support" />
      <div className="space-y-4">
        <Card>
          <h2 className="mb-3 font-bold">Contact the EV CONNECT team</h2>
          <ApiForm url="/api/support" reset submit="Send message" fields={[{ name: "subject", label: "Subject", required: true, wide: true }, { name: "message", label: "How can we help?", type: "textarea", required: true }]} />
        </Card>
        {tickets.map((t) => <TicketCard key={String(t._id)} t={t} />)}
      </div>
    </>
  );
}
