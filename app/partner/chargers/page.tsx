import Link from "next/link";
import { ActionButton } from "@/components/common/action-button";
import { PageHeader, Status, Table } from "@/components/common/page";
import { NotApproved, partnerContext } from "@/components/layouts/partner-gate";
import { Button } from "@/components/ui/button";
import { CHARGER_STATUSES } from "@/lib/constants";
import { dateTime, rupees } from "@/lib/format";
import { Charger } from "@/models/Charger";

export default async function Page() {
  const { partner } = await partnerContext();
  if (partner?.status !== "approved") return <NotApproved status={partner?.status} />;
  const rows = await Charger.find({ partnerId: partner._id }).populate<{ locationId: { name: string } }>("locationId", "name").lean();
  return (
    <>
      <PageHeader title="Chargers and availability"><Button asChild><Link href="/partner/locations">Add via a location</Link></Button></PageHeader>
      <p className="mb-3 text-sm text-muted">Drivers see the status you set here. Keep it current.</p>
      <Table empty="No chargers yet." head={["Charger", "Location", "Power", "Price", "Status", "Set status"]} rows={rows.map((c) => [
        <strong key="n">{c.name}</strong>, c.locationId?.name, `${c.currentType} ${c.powerKw} kW × ${c.connectorCount}`, `${rupees(c.pricePerKwh)}/kWh`,
        <span key="s"><Status value={c.status!} /><span className="block text-xs text-muted">{dateTime(c.statusUpdatedAt!)}</span></span>,
        <div key="a" className="flex flex-wrap gap-2">
          {CHARGER_STATUSES.filter((s) => s !== c.status).map((s) => <ActionButton key={s} url={`/api/chargers/${c._id}`} body={{ status: s }}>{s}</ActionButton>)}
          <ActionButton url={`/api/chargers/${c._id}`} method="DELETE" variant="danger" confirm="Delete this charger permanently?">Delete</ActionButton>
        </div>,
      ])} />
    </>
  );
}
