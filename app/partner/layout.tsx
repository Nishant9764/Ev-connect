import { AppShell } from "@/components/layouts/app-shell";
import { requireRole } from "@/lib/auth/dal";
import { Notification } from "@/models/misc";

export default async function Layout({ children }: { children: React.ReactNode }) {
  const user = await requireRole("partner");
  const unread = await Notification.countDocuments({ userId: user.id, read: false });
  return <AppShell role="partner" name={user.name} unread={unread}>{children}</AppShell>;
}
