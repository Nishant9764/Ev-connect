import { route } from "@/lib/api";
import { ROLES } from "@/lib/constants";
import { markAllRead } from "@/services/support.service";

export const PATCH = route({ roles: ROLES }, async ({ user }) => {
  await markAllRead(user.id);
  return { message: "All marked as read." };
});
