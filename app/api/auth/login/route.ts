import { NextResponse } from "next/server";
import { route } from "@/lib/api";
import { rateLimit } from "@/lib/auth/rate-limit";
import { homeFor, SESSION_COOKIE } from "@/lib/constants";
import { loginSchema } from "@/lib/validations/auth";
import { login, logout } from "@/services/auth.service";

export const POST = route({ body: loginSchema, limit: [30, 900] }, async ({ body, token }) => {
  await rateLimit("login-email", body.email, 8, 900);
  const session = await login(body);
  await logout(token); // do not leave a previous session behind
  const res = NextResponse.json({ redirect: homeFor(session.role) });
  res.cookies.set(SESSION_COOKIE, session.token, {
    httpOnly: true, sameSite: "lax", path: "/", maxAge: session.maxAgeSeconds,
    secure: process.env.NODE_ENV === "production",
  });
  return res;
});
