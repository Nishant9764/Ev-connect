import { route } from "@/lib/api";
import { getSessionUser } from "@/services/auth.service";

export const GET = route({}, async ({ token }) => ({ user: await getSessionUser(token) }));
