import { ApiForm } from "@/components/common/api-form";
import { PageHeader } from "@/components/common/page";
import { chargerFields } from "@/components/layouts/charger-fields";
import { NotApproved, partnerContext } from "@/components/layouts/partner-gate";
import { Card, EmptyState } from "@/components/ui/card";
import { Location } from "@/models/Location";

export default async function Page() {
  const { partner } = await partnerContext();
  if (partner?.status !== "approved") return <NotApproved status={partner?.status} />;
  const locations = await Location.find({ partnerId: partner._id }).lean();
  if (!locations.length) return <EmptyState title="Add a location first">Chargers belong to a location.</EmptyState>;
  return <><PageHeader title="Add charger" /><Card><ApiForm url="/api/chargers" reset submit="Add charger" fields={chargerFields(locations.map((l) => [String(l._id), l.name]))} /></Card></>;
}
