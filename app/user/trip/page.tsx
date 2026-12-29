import { PageHeader } from "@/components/common/page";
import { TripPlanner } from "@/components/maps/trip-planner";
import { requireRole } from "@/lib/auth/dal";

export const metadata = { title: "Trip planner" };

export default async function Page() {
  await requireRole("user");
  return <><PageHeader title="Trip planner" /><TripPlanner /></>;
}
