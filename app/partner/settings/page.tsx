import type { Metadata } from "next";
import { AccountPage } from "@/components/layouts/account-page";
import { requireRole } from "@/lib/auth/dal";

export const metadata: Metadata = { title: "Settings" };

export default async function Page() {
  return <AccountPage title="Settings" user={await requireRole("partner")} />;
}
