import Link from "next/link";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/card";
import { requireRole } from "@/lib/auth/dal";
import { getPartnerForOwner } from "@/services/partner.service";

export async function partnerContext() {
  const user = await requireRole("partner");
  return { user, partner: await getPartnerForOwner(user.id) };
}

export const NotApproved = ({ status }: { status?: string }) => (
  <EmptyState title="Your business is not approved yet">
    Status: {status?.replace("_", " ") ?? "draft"}. You can add locations after an admin approves it.
    <span className="mt-4 block"><Button asChild><Link href="/partner/onboarding">Open business application</Link></Button></span>
  </EmptyState>
);
