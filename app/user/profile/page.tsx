import type { Metadata } from "next";
import { AccountPage } from "@/components/layouts/account-page";
import { requireRole } from "@/lib/auth/dal";

export const metadata: Metadata = { title: "Profile" };

export default async function Page() {
  return <AccountPage title="Profile" user={await requireRole("user")} />;
}
