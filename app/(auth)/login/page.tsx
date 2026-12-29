import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/forms/auth-forms";
import { currentUser } from "@/lib/auth/dal";
import { homeFor } from "@/lib/constants";

export const metadata: Metadata = { title: "Log in" };

// Quick logins for presentations. Never available unless DEMO_MODE is on and the site is local.
function demoPassword() {
  const local = /\/\/(localhost|127\.0\.0\.1)(:|\/|$)/.test(process.env.APP_URL ?? "");
  return process.env.DEMO_MODE === "true" && local ? process.env.SEED_PASSWORD : undefined;
}

export default async function Page() {
  const user = await currentUser();
  if (user) redirect(homeFor(user.role));
  return <><h1 className="mb-5 text-2xl font-extrabold">Log in</h1><LoginForm demo={demoPassword()} /></>;
}
