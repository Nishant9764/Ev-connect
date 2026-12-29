import type { Metadata } from "next";
import { RegisterForm } from "@/components/forms/auth-forms";

export const metadata: Metadata = { title: "Register" };

export default async function Page({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const { type } = await searchParams;
  return (
    <>
      <div className="mb-6 space-y-1.5">
        <h1 className="text-2xl font-extrabold tracking-[-0.025em] text-navy sm:text-3xl">Create your account</h1>
        <p className="text-sm text-muted">
          {type === "partner" ? "Start listing your EV charging hubs on EV CONNECT." : "Join as a driver or charging partner in under a minute."}
        </p>
      </div>
      <RegisterForm defaultType={type === "partner" ? "partner" : "user"} />
    </>
  );
}
