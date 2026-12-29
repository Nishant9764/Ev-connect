import { ApiForm } from "@/components/common/api-form";
import { PageHeader } from "@/components/common/page";
import { Card } from "@/components/ui/card";
import { requireRole } from "@/lib/auth/dal";

export default async function Page() {
  await requireRole("admin");
  return (
    <>
      <PageHeader title="Announcements" />
      <Card><ApiForm url="/api/admin/announcements" reset submit="Send notification" fields={[
        { name: "audience", label: "Send to", type: "select", options: [["all", "Drivers and partners"], ["user", "Drivers"], ["partner", "Partners"]] },
        { name: "title", label: "Title", required: true }, { name: "body", label: "Message", type: "textarea", required: true }]} />
        <p className="mt-3 text-xs text-muted">Delivered inside the app. Email and SMS are off.</p></Card>
    </>
  );
}
