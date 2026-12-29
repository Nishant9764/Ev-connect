import { NextResponse } from "next/server";
import { route } from "@/lib/api";
import { rateLimit } from "@/lib/auth/rate-limit";
import { homeFor, SESSION_COOKIE } from "@/lib/constants";
import { registerSchema } from "@/lib/validations/auth";
import { login, register } from "@/services/auth.service";

export const POST = route({ body: registerSchema, limit: [10, 3600] }, async ({ body }) => {
  await rateLimit("register-email", body.email, 3, 3600);
  await register(body);
  // EMAIL OFF (demo): no verification step, so sign the new account in straight away.
  const session = await login({ email: body.email, password: body.password, remember: false });
  const res = NextResponse.json({ redirect: homeFor(session.role) });
  res.cookies.set(SESSION_COOKIE, session.token, {
    httpOnly: true, sameSite: "lax", path: "/", secure: process.env.NODE_ENV === "production",
  });
  return res;
});
