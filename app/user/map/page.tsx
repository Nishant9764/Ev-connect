import { PageHeader } from "@/components/common/page";
import { Explorer } from "@/components/maps/explorer";
import { requireRole } from "@/lib/auth/dal";

export const metadata = { title: "Find chargers" };

export default async function Page() {
  await requireRole("user");
  return <><PageHeader title="Find chargers" /><Explorer /></>;
}
