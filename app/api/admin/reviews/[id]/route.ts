import { route } from "@/lib/api";
import { toggleReview } from "@/services/admin.service";

export const PATCH = route({ roles: ["admin"] }, async ({ user, id }) => {
  await toggleReview(user, id);
  return { message: "Review updated." };
});
