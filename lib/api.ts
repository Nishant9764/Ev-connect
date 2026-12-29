import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { AppError } from "@/lib/errors";
import { env } from "@/lib/env";
import { SESSION_COOKIE, type Role } from "@/lib/constants";
import { getSessionUser, type CurrentUser } from "@/services/auth.service";
import { connectDb } from "@/lib/db/connect";
import { rateLimit } from "@/lib/auth/rate-limit";

type Context<B> = { req: NextRequest; body: B; user: CurrentUser; token: string; id: string };
type Options<S extends z.ZodType> = {
  body?: S;
  /** Omit for public endpoints. */
  roles?: readonly Role[];
  /** Per-IP limit as [requests, seconds]. */
  limit?: [number, number];
};

export function clientIp(req: NextRequest) {
  // Trustworthy only behind a proxy that overwrites this header (e.g. Vercel, nginx).
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}

function assertSameOrigin(req: NextRequest) {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return;
  if (req.headers.get("origin") !== new URL(env().APP_URL).origin) {
    throw new AppError(403, "Request origin not allowed.", "bad_origin");
  }
}

export function route<S extends z.ZodType = z.ZodUndefined>(
  options: Options<S>, handler: (ctx: Context<z.infer<S>>) => Promise<Response | object>,
) {
  return async (req: NextRequest, context: { params: Promise<Record<string, string>> }) => {
    try {
      assertSameOrigin(req);
      await connectDb();
      if (options.limit) await rateLimit(req.nextUrl.pathname, clientIp(req), ...options.limit);
      const token = req.cookies.get(SESSION_COOKIE)?.value ?? "";
      let user: CurrentUser | null = null;
      if (options.roles) {
        user = await getSessionUser(token);
        if (!user) throw new AppError(401, "Please log in.", "unauthenticated");
        if (!options.roles.includes(user.role)) throw new AppError(403, "You do not have access.", "forbidden");
      }
      let body: unknown;
      if (options.body) {
        const parsed = options.body.safeParse(await req.json().catch(() => null));
        if (!parsed.success) {
          const fields = Object.fromEntries(parsed.error.issues.map((i) => [i.path.join("."), i.message]));
          throw new AppError(400, "Check the highlighted fields.", "validation", fields);
        }
        body = parsed.data;
      }
      const id = (await context.params)?.id ?? "";
      if (id && !/^[a-f0-9]{24}$/.test(id)) throw new AppError(404, "Not found.", "not_found");
      const result = await handler({ id, req, body: body as z.infer<S>, user: user!, token });
      return result instanceof Response ? result : NextResponse.json(result);
    } catch (error) {
      if (error instanceof AppError) {
        return NextResponse.json({ error: error.message, code: error.code, fields: error.fields }, { status: error.status });
      }
      console.error(`[api] ${req.method} ${req.nextUrl.pathname}`, error);
      return NextResponse.json({ error: "Something went wrong. Please try again.", code: "server_error" }, { status: 500 });
    }
  };
}
