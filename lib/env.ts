import { z } from "zod";

const schema = z.object({
  MONGODB_URI: z.string().min(1, "Set MONGODB_URI (see .env.example)"),
  AUTH_SECRET: z.string().min(32, "AUTH_SECRET must be at least 32 characters"),
  APP_URL: z.url("APP_URL must be a full URL such as http://localhost:3000"),
  RESEND_API_KEY: z.string().optional(),
  EMAIL_FROM: z.string().optional(),
  SUPPORT_EMAIL: z.string().optional(),
});

let cached: z.infer<typeof schema> | undefined;

/** Validated lazily so `next build` does not need secrets. */
export function env() {
  if (!cached) {
    const result = schema.safeParse(process.env);
    if (!result.success) {
      throw new Error(`Invalid environment: ${result.error.issues.map((i) => i.message).join("; ")}`);
    }
    cached = result.data;
  }
  return cached;
}
