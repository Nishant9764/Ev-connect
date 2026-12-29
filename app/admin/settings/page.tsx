import { ApiForm } from "@/components/common/api-form";
import { PageHeader } from "@/components/common/page";
import { AccountPage } from "@/components/layouts/account-page";
import { Card } from "@/components/ui/card";
import { requireRole } from "@/lib/auth/dal";
import { getSettings } from "@/services/booking.service";

export default async function Page() {
  const user = await requireRole("admin");
  const s = await getSettings();
  return (
    <>
      <PageHeader title="Platform settings" />
      <Card className="mb-8"><ApiForm url="/api/admin/settings" method="PATCH" submit="Save settings" fields={[
        { name: "commissionPercent", label: "Commission (%)", type: "number", value: s.commissionPercent, required: true },
        { name: "cancelMinutes", label: "Free cancellation until (minutes before start)", type: "number", value: s.cancelMinutes, required: true }]} /></Card>
      <AccountPage title="Your account" user={user} />
    </>
  );
}
