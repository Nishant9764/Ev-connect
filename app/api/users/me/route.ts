import { route } from "@/lib/api";
import { ROLES } from "@/lib/constants";
import { profileSchema } from "@/lib/validations/auth";
import { updateProfile } from "@/services/user.service";

export const GET = route({ roles: ROLES }, async ({ user }) => ({ user }));

export const PATCH = route({ roles: ROLES, body: profileSchema }, async ({ user, body }) => {
  await updateProfile(user.id, body);
  return { message: "Profile saved." };
});
