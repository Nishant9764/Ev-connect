import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Page() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold">Forgot your password?</h1>
      <p className="text-sm text-muted">Email reset is switched off for now. Send us a message and an admin will set a temporary password for you.</p>
      <Button asChild className="w-full"><Link href="/contact">Contact support</Link></Button>
    </div>
  );
}

// EMAIL OFF (demo): original page
// import type { Metadata } from "next";
// import { EmailOnlyForm } from "@/components/forms/auth-forms";
//
// export const metadata: Metadata = { title: "Forgot password" };
//
// export default function Page() {
//   return <><h1 className="mb-5 text-2xl font-extrabold">Forgot password</h1><EmailOnlyForm url="/api/auth/forgot-password" label="Send reset link" /></>;
// }
