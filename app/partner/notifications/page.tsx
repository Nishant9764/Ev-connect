import { NotificationsPage } from "@/components/layouts/notifications-page";
import { requireRole } from "@/lib/auth/dal";

export default async function Page() {
  return <NotificationsPage userId={(await requireRole("partner")).id} />;
}
