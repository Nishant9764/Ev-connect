import { route } from "@/lib/api";
import { onboardingSchema } from "@/lib/validations/app";
import { getPartnerForOwner, submitOnboarding } from "@/services/partner.service";

export const GET = route({ roles: ["partner"] }, async ({ user }) => ({ partner: await getPartnerForOwner(user.id) }));
export const PATCH = route({ roles: ["partner"], body: onboardingSchema }, async ({ user, body }) => {
  await submitOnboarding(user.id, body);
  return { message: "Application submitted for review.", redirect: "/partner/dashboard" };
});
