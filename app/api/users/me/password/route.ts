import { route } from "@/lib/api";
import { ROLES } from "@/lib/constants";
import { changePasswordSchema } from "@/lib/validations/auth";
import { changePassword } from "@/services/user.service";

export const POST = route({ roles: ROLES, body: changePasswordSchema, limit: [10, 900] }, async ({ user, body, token }) => {
  await changePassword(user.id, body.currentPassword, body.password, token);
  return { message: "Password changed. Other devices have been signed out." };
});
