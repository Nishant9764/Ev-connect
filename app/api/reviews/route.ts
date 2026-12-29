import { route } from "@/lib/api";
import { reviewSchema } from "@/lib/validations/app";
import { addReview } from "@/services/driver.service";

export const POST = route({ roles: ["user"], body: reviewSchema }, async ({ user, body }) => {
  await addReview(user.id, body);
  return { message: "Thanks for your review." };
});
