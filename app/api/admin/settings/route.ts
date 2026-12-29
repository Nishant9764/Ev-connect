import { route } from "@/lib/api";
import { settingsSchema } from "@/lib/validations/app";
import { saveSettings } from "@/services/admin.service";

export const PATCH = route({ roles: ["admin"], body: settingsSchema }, async ({ user, body }) => {
  await saveSettings(user, body);
  return { message: "Settings saved. New bookings use these values." };
});
