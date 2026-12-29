import { route } from "@/lib/api";
import { announceSchema } from "@/lib/validations/app";
import { announce } from "@/services/admin.service";

export const POST = route({ roles: ["admin"], body: announceSchema }, async ({ user, body }) => ({
  message: `Sent to ${await announce(user, body.audience, body.title, body.body)} accounts.`,
}));
