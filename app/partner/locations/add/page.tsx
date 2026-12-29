import { PageHeader } from "@/components/common/page";
import { NotApproved, partnerContext } from "@/components/layouts/partner-gate";
import { LocationForm } from "@/components/maps/location-form";
import { Card } from "@/components/ui/card";

export default async function Page() {
  const { partner } = await partnerContext();
  if (partner?.status !== "approved") return <NotApproved status={partner?.status} />;
  return <><PageHeader title="Add location" /><Card><LocationForm /></Card></>;
}
