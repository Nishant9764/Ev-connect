import { SupportPage } from "@/components/layouts/support-page";
import { requireRole } from "@/lib/auth/dal";

export default async function Page() {
  return <SupportPage userId={(await requireRole("partner")).id} />;
}
