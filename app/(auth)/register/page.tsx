import type { Metadata } from "next";
import { RegisterForm } from "@/components/forms/auth-forms";

export const metadata: Metadata = { title: "Register" };

export default async function Page({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const { type } = await searchParams;
  return (
    <>
      <h1 className="mb-5 text-2xl font-extrabold">Create your account</h1>
      <RegisterForm defaultType={type === "partner" ? "partner" : "user"} />
    </>
  );
}
