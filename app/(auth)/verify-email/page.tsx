import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Page() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold">Email verification is off</h1>
      <p className="text-sm text-muted">You do not need to verify your email. Just log in.</p>
      <Button asChild className="w-full"><Link href="/login">Log in</Link></Button>
    </div>
  );
}

// EMAIL OFF (demo): original page
// import type { Metadata } from "next";
// import { EmailOnlyForm, VerifyForm } from "@/components/forms/auth-forms";
//
// export const metadata: Metadata = { title: "Verify email" };
//
// export default async function Page({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
//   const { token } = await searchParams;
//   return (
//     <>
//       <h1 className="mb-5 text-2xl font-extrabold">Verify your email</h1>
//       {typeof token === "string" ? <VerifyForm token={token} /> : <EmailOnlyForm url="/api/auth/resend-verification" label="Send verification link" />}
//     </>
//   );
// }
