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
  return (
    <>
      <div className="mb-6 space-y-1.5">
        <h1 className="text-2xl font-extrabold tracking-[-0.025em] text-navy sm:text-3xl">Welcome back</h1>
        <p className="text-sm text-muted">Sign in to manage bookings, chargers, and trips.</p>
      </div>
      <LoginForm demo={demoPassword()} />
    </>
  );
}
