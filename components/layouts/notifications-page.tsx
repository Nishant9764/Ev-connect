import Link from "next/link";
import { ActionButton } from "@/components/common/action-button";
import { PageHeader } from "@/components/common/page";
import { Card, EmptyState } from "@/components/ui/card";
import { dateTime } from "@/lib/format";
import { Notification } from "@/models/misc";

export async function NotificationsPage({ userId }: { userId: string }) {
  const items = await Notification.find({ userId }).sort({ createdAt: -1 }).limit(50).lean();
  return (
    <>
      <PageHeader title="Notifications">{items.some((n) => !n.read) && <ActionButton url="/api/notifications">Mark all as read</ActionButton>}</PageHeader>
      <div className="space-y-2">
        {items.map((n) => (
          <Card key={String(n._id)} className={n.read ? "p-4 opacity-70" : "border-primary p-4"}>
            <p className="font-bold">{n.title}{!n.read && <span className="ml-2 text-xs text-primary">New</span>}</p>
            <p className="text-sm">{n.body}</p>
            <p className="mt-1 text-xs text-muted">{dateTime(n.createdAt)} {n.link && <Link href={n.link} className="ml-2 font-semibold text-primary">Open</Link>}</p>
          </Card>
        ))}
        {!items.length && <EmptyState title="Nothing yet">Booking updates and messages from the team appear here.</EmptyState>}
      </div>
    </>
  );
}
