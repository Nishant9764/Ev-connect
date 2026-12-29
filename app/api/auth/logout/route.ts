import { NextResponse } from "next/server";
import { route } from "@/lib/api";
import { SESSION_COOKIE } from "@/lib/constants";
import { logout } from "@/services/auth.service";

export const POST = route({}, async ({ token }) => {
  await logout(token);
  const res = NextResponse.json({ redirect: "/login" });
  res.cookies.delete(SESSION_COOKIE);
  return res;
});
