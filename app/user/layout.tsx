import { AppShell } from "@/components/layouts/app-shell";
import { requireRole } from "@/lib/auth/dal";
import { Notification } from "@/models/misc";

export default async function Layout({ children }: { children: React.ReactNode }) {
  const user = await requireRole("user");
  const unread = await Notification.countDocuments({ userId: user.id, read: false });
  return <AppShell role="user" name={user.name} unread={unread}>{children}</AppShell>;
}
