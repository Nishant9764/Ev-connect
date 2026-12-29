import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/services/auth.service";
import { homeFor, SESSION_COOKIE, type Role } from "@/lib/constants";

export const currentUser = cache(async () => getSessionUser((await cookies()).get(SESSION_COOKIE)?.value));

/** Call at the top of every protected page: layouts do not re-run on client navigation. */
export async function requireRole(role: Role) {
  const user = await currentUser();
  if (!user) redirect("/login");
  if (user.role !== role) redirect(homeFor(user.role));
  return user;
}
