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
// import Link from "next/link";
// import { ResetForm } from "@/components/forms/auth-forms";
// import { Alert } from "@/components/ui/card";
//
// export const metadata: Metadata = { title: "Reset password" };
//
// export default async function Page({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
//   const { token } = await searchParams;
//   return (
//     <>
//       <h1 className="mb-5 text-2xl font-extrabold">Reset password</h1>
//       {typeof token === "string" ? <ResetForm token={token} /> : (
//         <><Alert tone="danger">This reset link is incomplete.</Alert>
//           <Link href="/forgot-password" className="mt-4 inline-block text-sm font-semibold text-primary">Request a new link</Link></>
//       )}
//     </>
//   );
// }
