import { ActionButton } from "@/components/common/action-button";
import { Status, Table } from "@/components/common/page";
import { dateTime, rupees } from "@/lib/format";

export type BookingRow = {
  _id: unknown; reference: string; start: Date; end: Date; status?: string | null; estimatedKwh: number; estimatedAmount: number; finalAmount?: number | null;
  userId?: { name: string; phone: string } | null; locationId?: { name: string } | null; chargerId?: { name: string } | null; partnerId?: { businessName?: string } | null;
};

export function BookingTable({ rows, role }: { rows: BookingRow[]; role: "partner" | "admin" }) {
  const actions = (b: BookingRow) => {
    const url = `/api/bookings/${b._id}`;
    if (role === "admin") return ["pending", "confirmed"].includes(b.status!) && <ActionButton url={url} body={{ action: "cancel" }} variant="danger" confirm="Cancel this booking for the customer?">Cancel</ActionButton>;
    return (
      <div className="flex flex-wrap gap-2">
        {b.status === "pending" && <ActionButton url={url} body={{ action: "confirm" }} variant="primary">Confirm</ActionButton>}
        {b.status === "confirmed" && <ActionButton url={url} body={{ action: "check_in" }} variant="primary" ask={{ name: "code", label: "Customer's check-in code" }}>Check in</ActionButton>}
        {b.status === "checked_in" && <ActionButton url={url} body={{ action: "complete" }} variant="primary" ask={{ name: "energyKwh", label: "Energy delivered (kWh)", numeric: true, value: String(b.estimatedKwh) }}>Complete</ActionButton>}
        {b.status === "confirmed" && b.start <= new Date() && <ActionButton url={url} body={{ action: "no_show" }} confirm="Mark that the customer did not arrive?">No show</ActionButton>}
        {["pending", "confirmed"].includes(b.status!) && <ActionButton url={url} body={{ action: "reject" }} variant="danger" ask={{ name: "reason", label: "Reason for rejecting" }}>Reject</ActionButton>}
      </div>
    );
  };
  return (
    <Table empty="No bookings match." head={["Booking", "Customer", role === "admin" ? "Partner and location" : "Location", "Amount", "Status", "Actions"]} rows={rows.map((b) => [
      <span key="b"><strong>{b.reference}</strong><span className="block whitespace-nowrap text-xs">{dateTime(b.start)}</span></span>,
      <span key="c">{b.userId?.name}<a className="block text-xs text-primary" href={`tel:${b.userId?.phone}`}>{b.userId?.phone}</a></span>,
      <span key="l">{role === "admin" && <strong className="block">{b.partnerId?.businessName}</strong>}{b.locationId?.name}<span className="block text-xs text-muted">{b.chargerId?.name}</span></span>,
      b.finalAmount != null ? rupees(b.finalAmount) : `~${rupees(b.estimatedAmount)}`, <Status key="s" value={b.status!} />, actions(b),
    ])} />
  );
}
