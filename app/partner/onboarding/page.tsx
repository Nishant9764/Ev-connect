import { ApiForm } from "@/components/common/api-form";
import { PageHeader, Status } from "@/components/common/page";
import { partnerContext } from "@/components/layouts/partner-gate";
import { Card } from "@/components/ui/card";
import { PARTNER_CATEGORIES } from "@/lib/constants";

export default async function Page() {
  const { partner } = await partnerContext();
  const editable = ["draft", "rejected", "submitted"].includes(partner?.status ?? "");
  return (
    <>
      <PageHeader title="Business application"><Status value={partner?.status ?? "draft"} /></PageHeader>
      {partner?.rejectionReason && <Card className="mb-4 text-sm text-danger">Reason from admin: {partner.rejectionReason}</Card>}
      <Card>
        {editable ? (
          <ApiForm url="/api/partners/me" method="PATCH" submit="Submit for verification" fields={[
            { name: "businessName", label: "Business name", required: true, value: partner?.businessName ?? "" },
            { name: "category", label: "Category", type: "select", options: [...PARTNER_CATEGORIES], value: partner?.category ?? "hotel" },
            { name: "address", label: "Business address", required: true, wide: true, value: partner?.address ?? "" },
            { name: "gstin", label: "GSTIN (optional)", value: partner?.gstin ?? "" },
            { name: "description", label: "About your charging facility", type: "textarea", value: partner?.description ?? "", hint: "Include the charging equipment installed. Ordinary wall sockets are not accepted." },
          ]} />
        ) : <dl className="space-y-1 text-sm"><p><strong>{partner?.businessName}</strong></p><p>{partner?.address}</p><p>Contact the team through Support to change these details.</p></dl>}
        <p className="mt-4 text-xs text-muted">This demo does not collect documents, PAN or bank details.</p>
      </Card>
    </>
  );
}
