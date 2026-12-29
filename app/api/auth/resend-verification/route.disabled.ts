// EMAIL OFF (demo): rename to route.ts and uncomment to turn this endpoint back on.
export {};

// import { route } from "@/lib/api";
// import { rateLimit } from "@/lib/auth/rate-limit";
// import { emailSchema } from "@/lib/validations/auth";
// import { resendVerification } from "@/services/auth.service";
//
// export const POST = route({ body: emailSchema, limit: [10, 3600] }, async ({ body }) => {
//   await rateLimit("resend-email", body.email, 3, 3600);
//   await resendVerification(body.email);
//   return { message: "If that account needs verification, a new link is on its way." };
// });
